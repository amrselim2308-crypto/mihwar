import { TRPCError } from "@trpc/server";
import type { User } from "../../drizzle/schema.js";

export type Role = "user" | "admin";
export type Permission =
  | "teacher:apply"
  | "teacher:manage-own"
  | "teacher:manage-booking"
  | "booking:create"
  | "booking:cancel-own"
  | "payment:start"
  | "library:contribute"
  | "library:review"
  | "admin:overview";

const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  user: [
    "teacher:apply",
    "teacher:manage-own",
    "teacher:manage-booking",
    "booking:create",
    "booking:cancel-own",
    "payment:start",
    "library:contribute",
  ],
  admin: [
    "teacher:apply",
    "teacher:manage-own",
    "teacher:manage-booking",
    "booking:create",
    "booking:cancel-own",
    "payment:start",
    "library:contribute",
    "library:review",
    "admin:overview",
  ],
};

export function canRole(user: User | null, permission: Permission) {
  if (!user) return false;
  return ROLE_PERMISSIONS[user.role as Role]?.includes(permission) ?? false;
}

export function requirePermission(user: User | null, permission: Permission) {
  if (!canRole(user, permission)) {
    throw new TRPCError({
      code: user ? "FORBIDDEN" : "UNAUTHORIZED",
      message: "You do not have permission to perform this action",
    });
  }
}
