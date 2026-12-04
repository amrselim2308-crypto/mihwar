import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { ENV } from "./_core/env.js";
import { storageCreateSignedUploadUrl, storageHeadObject, storageScanObject } from "./storage.js";
import { attachPublicTeacherApplicationDocument } from "./db.js";

export const MAX_TEACHER_DOCUMENT_BYTES = 5 * 1024 * 1024;
export const MAX_TEACHER_VIDEO_BYTES = 100 * 1024 * 1024;
export const teacherUploadMimeTypes = ["application/pdf", "image/jpeg", "image/png", "video/mp4", "video/webm"] as const;
export const teacherUploadMetadataSchema = z.object({
  documentType: z.enum(["qualification", "experience", "supporting", "intro_video"]),
  originalName: z.string().trim().min(1).max(180),
  mimeType: z.enum(teacherUploadMimeTypes),
  fileSize: z.number().int().positive(),
});
export type TeacherUploadMetadata = z.infer<typeof teacherUploadMetadataSchema>;

type UploadClaims = TeacherUploadMetadata & { applicationId: number; key: string; exp: number };

function safeName(name: string, mime: TeacherUploadMetadata["mimeType"]) {
  const extension = mime === "application/pdf" ? ".pdf"
    : mime === "image/jpeg" ? ".jpg"
    : mime === "image/png" ? ".png"
    : mime === "video/mp4" ? ".mp4" : ".webm";
  let safe = name.normalize("NFC").replace(/[\\/\u0000-\u001f\u007f]/g, "_").replace(/^\.+/, "").trim().replace(/[. ]+$/, "");
  if (!safe) safe = "teacher-application-file";
  if (!safe.toLowerCase().endsWith(extension)) safe = safe.replace(/\.[^.]{1,12}$/, "") + extension;
  return safe.slice(0, 180);
}

function signature(value: string) {
  return createHmac("sha256", ENV.cookieSecret).update(value).digest();
}

function signClaims(claims: UploadClaims) {
  if (!ENV.cookieSecret || ENV.cookieSecret.length < 32) throw new Error("Upload signing is not configured");
  const payload = Buffer.from(JSON.stringify(claims)).toString("base64url");
  return payload + "." + signature(payload).toString("base64url");
}

function verifyClaims(token: string): UploadClaims {
  if (!ENV.cookieSecret || ENV.cookieSecret.length < 32) throw new Error("Upload signing is not configured");
  const [payload, supplied, extra] = token.split(".");
  if (!payload || !supplied || extra) throw new Error("Invalid upload token");
  const expected = signature(payload);
  const actual = Buffer.from(supplied, "base64url");
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) throw new Error("Invalid upload token");
  const claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as UploadClaims;
  if (!Number.isInteger(claims.applicationId) || claims.applicationId < 1 || claims.exp < Math.floor(Date.now() / 1000)) {
    throw new Error("Upload token expired");
  }
  return claims;
}

export async function createTeacherUploadTickets(applicationId: number, files: TeacherUploadMetadata[]) {
  if (files.length > 6 || files.filter(file => file.documentType === "intro_video").length > 1
    || files.filter(file => file.documentType !== "intro_video").length > 5) {
    throw new Error("Upload file count exceeds the allowed limit");
  }
  const totalDocuments = files.filter(file => file.documentType !== "intro_video").reduce((sum, file) => sum + file.fileSize, 0);
  if (totalDocuments > 20 * 1024 * 1024) throw new Error("Combined document size exceeds 20 MB");
  return Promise.all(files.map(async input => {
    const metadata = teacherUploadMetadataSchema.parse(input);
    const isVideo = metadata.documentType === "intro_video";
    if (isVideo !== metadata.mimeType.startsWith("video/")) throw new Error("Video and document file types cannot be mixed");
    if (metadata.fileSize > (isVideo ? MAX_TEACHER_VIDEO_BYTES : MAX_TEACHER_DOCUMENT_BYTES)) {
      throw new Error(isVideo ? "Introduction video exceeds 100 MB" : "A document exceeds 5 MB");
    }
    const mime = metadata.mimeType;
    const extension = mime === "application/pdf" ? "pdf" : mime === "image/jpeg" ? "jpg"
      : mime === "image/png" ? "png" : mime === "video/mp4" ? "mp4" : "webm";
    const key = `mihwar/teacher-applications/quarantine/${applicationId}/${randomUUID()}.${extension}`;
    const claims: UploadClaims = {
      ...metadata, originalName: safeName(metadata.originalName, mime), applicationId, key,
      exp: Math.floor(Date.now() / 1000) + 30 * 60,
    };
    const signed = await storageCreateSignedUploadUrl(key, mime, 600);
    return { url: signed.url, method: "PUT" as const, headers: signed.headers, token: signClaims(claims), originalName: claims.originalName };
  }));
}

export async function finalizeTeacherUpload(token: string) {
  const claims = verifyClaims(token);
  const object = await storageHeadObject(claims.key);
  if (object.contentLength !== claims.fileSize || object.contentType !== claims.mimeType) {
    throw new Error("Uploaded file size or type does not match the application");
  }
  let scanStatus: "clean" | "pending_scan" | "infected";
  try {
    const scan = await storageScanObject(claims.key, claims.mimeType);
    scanStatus = scan === "clean" ? "clean" : "infected";
  } catch {
    scanStatus = "pending_scan";
  }
  await attachPublicTeacherApplicationDocument({
    applicationId: claims.applicationId,
    documentType: claims.documentType,
    originalName: claims.originalName,
    mimeType: claims.mimeType,
    fileSize: claims.fileSize,
    storageKey: claims.key,
    scanStatus,
  });
  return { scanStatus };
}

export function readTeacherUploadToken(token: string) {
  return verifyClaims(token);
}
