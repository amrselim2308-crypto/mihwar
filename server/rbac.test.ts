import { describe, expect, it } from "vitest";
import { canRole, requirePermission } from "./_core/rbac";

describe("Mihwar RBAC", () => {
  it("limits the supported account roles to the current user/admin model", () => {
    expect(canRole({ role: "admin" } as never, "admin:overview")).toBe(true);
    expect(canRole({ role: "user" } as never, "admin:overview")).toBe(false);
    for (const role of ["student", "parent", "teacher", "super_admin"]) {
      expect(canRole({ role } as never, "admin:overview")).toBe(false);
      expect(canRole({ role } as never, "payment:start")).toBe(false);
    }
  });

  it("keeps all sensitive library and admin permissions unavailable to regular accounts", () => {
    const sensitivePermissions = ["library:review", "admin:overview"] as const;
    for (const permission of sensitivePermissions) {
      expect(canRole({ role: "user" } as never, permission)).toBe(false);
      expect(canRole({ role: "admin" } as never, permission)).toBe(true);
    }
  });

  it("allows only administrators to review library resources", () => {
    expect(canRole({ role: "admin" } as never, "library:review")).toBe(true);
    expect(canRole({ role: "user" } as never, "library:review")).toBe(false);
  });

  it("allows ordinary users to create and cancel their own bookings", () => {
    expect(canRole({ role: "user" } as never, "booking:create")).toBe(true);
    expect(canRole({ role: "user" } as never, "booking:cancel-own")).toBe(true);
  });

  it("rejects unauthenticated actors", () => {
    expect(canRole(null, "admin:overview")).toBe(false);
    expect(() => requirePermission(null, "admin:overview")).toThrow();
  });

  it("throws when an ordinary user requests an administrator-only permission", () => {
    expect(() => requirePermission({ role: "user" } as never, "library:review")).toThrow();
  });
});
