import { describe, expect, it } from "vitest";
import { canDownloadLibraryResource } from "./library-router";

describe("private library resource access", () => {
  const pending = { status: "pending", uploaderUserId: 7 };

  it("allows only the uploader or an administrator to access non-public resources", () => {
    expect(canDownloadLibraryResource(null, pending)).toBe(false);
    expect(canDownloadLibraryResource({ id: 8, role: "user" }, pending)).toBe(false);
    expect(canDownloadLibraryResource({ id: 7, role: "user" }, pending)).toBe(true);
    expect(canDownloadLibraryResource({ id: 8, role: "admin" }, pending)).toBe(true);
  });

  it("allows approved resources to retain public library access", () => {
    expect(canDownloadLibraryResource(null, { status: "approved", uploaderUserId: 7 })).toBe(true);
  });
});
