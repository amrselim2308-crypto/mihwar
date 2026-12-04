import { randomUUID } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { gradeForCode } from "../shared/library-catalog.js";
import { adminProcedure, protectedProcedure, publicProcedure, rateLimitedProtectedProcedure, router } from "./_core/trpc.js";
import { getTeacherProfileForUser } from "./db.js";
import { storageGetSignedUrl, storagePut } from "./storage.js";
import {
  createLibraryResource,
  deleteLibraryBookmark,
  getLibraryResourceById,
  listLibraryBookmarks,
  listLibraryResources,
  listPendingLibraryResources,
  reviewLibraryResource,
  saveLibraryBookmark,
} from "./library-db.js";
import { libraryContributionSchema, libraryReviewSchema, librarySearchSchema } from "./library-schemas.js";
import { requirePermission } from "./_core/rbac.js";
import { writeAuditEvent } from "./_core/audit.js";
import type { User } from "../drizzle/schema.js";

const idInput = z.object({ resourceId: z.number().int().positive() });
const bookmarkInput = idInput.extend({ pageNumber: z.number().int().min(1).max(100_000) });

export function canDownloadLibraryResource(
  user: Pick<User, "id" | "role"> | null,
  resource: { status: string; uploaderUserId: number | null },
) {
  if (resource.status === "approved") return true;
  return Boolean(user && (user.role === "admin" || user.id === resource.uploaderUserId));
}

export const libraryRouter = router({
  list: publicProcedure.input(librarySearchSchema).query(({ input }) => listLibraryResources(input)),
  saved: protectedProcedure.query(({ ctx }) => listLibraryBookmarks(ctx.user.id)),
  saveBookmark: protectedProcedure.input(bookmarkInput).mutation(async ({ ctx, input }) => {
    const resource = await getLibraryResourceById(input.resourceId);
    if (!resource || resource.status !== "approved" || resource.format !== "pdf") {
      throw new TRPCError({ code: "NOT_FOUND", message: "Approved PDF resource not found" });
    }
    return saveLibraryBookmark(ctx.user.id, input.resourceId, input.pageNumber);
  }),
  removeBookmark: protectedProcedure.input(idInput).mutation(({ ctx, input }) => deleteLibraryBookmark(ctx.user.id, input.resourceId)),
  canContribute: protectedProcedure.query(async ({ ctx }) => {
    const profile = await getTeacherProfileForUser(ctx.user.id);
    return Boolean(profile && profile.status === "approved" && profile.credentialsVerified);
  }),
  downloadUrl: publicProcedure.input(idInput).query(async ({ ctx, input }) => {
    const resource = await getLibraryResourceById(input.resourceId);
    const privateResource = resource?.status !== "approved";
    if (!resource?.storageKey) {
      if (privateResource) {
        await writeAuditEvent({
          actorUserId: ctx.user?.id ?? null,
          action: "library.private_download",
          entityType: "library_resource",
          entityId: input.resourceId,
          outcome: "failure",
          requestId: ctx.req.get("X-Request-Id"),
          ipAddress: ctx.req.ip,
          metadata: { reason: "file_unavailable" },
        });
      }
      throw new TRPCError({ code: "NOT_FOUND", message: "Resource file not found" });
    }
    if (!canDownloadLibraryResource(ctx.user, resource)) {
      await writeAuditEvent({
        actorUserId: ctx.user?.id ?? null,
        action: "library.private_download",
        entityType: "library_resource",
        entityId: input.resourceId,
        outcome: "failure",
        requestId: ctx.req.get("X-Request-Id"),
        ipAddress: ctx.req.ip,
        metadata: { reason: "not_owner_or_admin" },
      });
      throw new TRPCError({ code: "NOT_FOUND", message: "Resource not found" });
    }
    let url: string;
    try {
      url = await storageGetSignedUrl(resource.storageKey);
    } catch {
      if (privateResource) {
        await writeAuditEvent({
          actorUserId: ctx.user?.id ?? null,
          action: "library.private_download",
          entityType: "library_resource",
          entityId: input.resourceId,
          outcome: "failure",
          requestId: ctx.req.get("X-Request-Id"),
          ipAddress: ctx.req.ip,
          metadata: { reason: "storage_unavailable" },
        });
      }
      throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "The resource file is temporarily unavailable" });
    }
    if (privateResource) {
      await writeAuditEvent({
        actorUserId: ctx.user?.id ?? null,
        action: "library.private_download",
        entityType: "library_resource",
        entityId: input.resourceId,
        outcome: "success",
        requestId: ctx.req.get("X-Request-Id"),
        ipAddress: ctx.req.ip,
      });
    }
    return { url };
  }),
  submitContribution: rateLimitedProtectedProcedure(5).input(libraryContributionSchema).mutation(async ({ ctx, input }) => {
    requirePermission(ctx.user, "library:contribute");
    const profile = await getTeacherProfileForUser(ctx.user.id);
    if (!profile || profile.status !== "approved" || !profile.credentialsVerified) {
      throw new TRPCError({ code: "FORBIDDEN", message: "Only credential-reviewed teachers may contribute" });
    }
    const grade = gradeForCode(input.countryCode, input.gradeCode);
    if (!grade) throw new TRPCError({ code: "BAD_REQUEST", message: "Grade does not belong to selected country" });

    let storageKey: string | null = null;
    if (input.fileBase64) {
      const bytes = Buffer.from(input.fileBase64, "base64");
      if (bytes.byteLength === 0 || bytes.byteLength > 3 * 1024 * 1024 || bytes.subarray(0, 5).toString("ascii") !== "%PDF-") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Upload a valid PDF file up to 3 MB" });
      }
      try {
        const uploaded = await storagePut(`mihwar/library/${randomUUID()}.pdf`, bytes, "application/pdf");
        storageKey = uploaded.key;
      } catch {
        throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "File storage is temporarily unavailable" });
      }
    }

    try {
      return await createLibraryResource({
        ...input,
        countryCode: grade.countryCode,
        storageKey,
        uploaderUserId: ctx.user.id,
        uploaderTeacherProfileId: profile.id,
      });
    } catch (error) {
      console.error("[Library] Failed to record teacher contribution");
      throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "The contribution could not be saved" });
    }
  }),
  reviewQueue: adminProcedure.query(() => listPendingLibraryResources()),
  review: adminProcedure.input(libraryReviewSchema).mutation(async ({ ctx, input }) => {
    requirePermission(ctx.user, "library:review");
    const auditReviewFailure = (reason: string) => writeAuditEvent({
      actorUserId: ctx.user.id,
      action: "library.resource_reviewed",
      entityType: "library_resource",
      entityId: input.resourceId,
      outcome: "failure",
      requestId: ctx.req.get("X-Request-Id"),
      ipAddress: ctx.req.ip,
      metadata: { decision: input.decision, reason },
    });
    const resource = await getLibraryResourceById(input.resourceId);
    if (!resource || resource.status !== "pending") {
      await auditReviewFailure("not_found_or_not_pending");
      throw new TRPCError({ code: "NOT_FOUND", message: "Pending resource not found" });
    }
    if (input.decision === "approve") {
      if (!resource.rightsNote.trim() || (!resource.storageKey && !resource.externalUrl) || input.rightsVerified !== true) {
        await auditReviewFailure("rights_not_verified");
        throw new TRPCError({ code: "BAD_REQUEST", message: "Confirm the rights review and verify the resource source before approval" });
      }
      if (resource.rightsType === "teacher_original" && !["study_notes", "question_bank"].includes(resource.category)) {
        await auditReviewFailure("unsupported_original_category");
        throw new TRPCError({ code: "BAD_REQUEST", message: "Teacher-original files are only publishable as original study notes or question banks" });
      }
      if (resource.rightsType !== "teacher_original" && (resource.storageKey || !resource.sourceUrl || !resource.externalUrl)) {
        await auditReviewFailure("licensed_material_must_link_to_source");
        throw new TRPCError({ code: "BAD_REQUEST", message: "Licensed and past-exam materials must point to a verified authorized source, not an uploaded copy" });
      }
    }
    let reviewed: Awaited<ReturnType<typeof reviewLibraryResource>>;
    try {
      reviewed = await reviewLibraryResource(input.resourceId, ctx.user.id, input.decision, input.reviewNote ?? "");
    } catch (error) {
      await auditReviewFailure(error instanceof Error ? error.name : "unknown_error");
      throw error;
    }
    if (!reviewed) {
      await auditReviewFailure("already_reviewed");
      throw new TRPCError({ code: "CONFLICT", message: "This resource was already reviewed. Refresh the review queue." });
    }
    await writeAuditEvent({
      actorUserId: ctx.user.id,
      action: "library.resource_reviewed",
      entityType: "library_resource",
      entityId: input.resourceId,
      outcome: "success",
      requestId: ctx.req.get("X-Request-Id"),
      ipAddress: ctx.req.ip,
      metadata: { decision: input.decision },
    });
    return reviewed;
  }),
});
