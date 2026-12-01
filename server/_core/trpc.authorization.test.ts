import { describe, expect, it, vi } from "vitest";
import { adminProcedure, permissionProcedure, router } from "./trpc";
import type { TrpcContext } from "./context";
import type { User } from "../../drizzle/schema";

const authorizationRouter = router({
  admin: adminProcedure.query(({ ctx }) => ctx.user.id),
  reviewLibrary: permissionProcedure("library:review").query(({ ctx }) => ctx.user?.id ?? null),
});

function context(user: User | null) {
  return {
    req: {} as TrpcContext["req"],
    res: {} as TrpcContext["res"],
    user,
  } satisfies TrpcContext;
}

function actor(role: User["role"], mfaEnabled = false): User {
  const now = new Date();
  return {
    id: 8,
    openId: "authorization-test",
    name: "Test Actor",
    email: "actor@example.invalid",
    loginMethod: "test",
    role,
    createdAt: now,
    updatedAt: now,
    lastSignedIn: now,
    emailVerifiedAt: null,
    mfaEnabled,
    mfaSecret: null,
    sessionEpoch: 0,
  };
}

describe("tRPC authorization middleware", () => {
  it("rejects anonymous and ordinary accounts from administrator procedures", async () => {
    await expect(authorizationRouter.createCaller(context(null)).admin()).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(authorizationRouter.createCaller(context(actor("user"))).admin()).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("requires MFA for administrator procedures in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    try {
      await expect(authorizationRouter.createCaller(context(actor("admin", false))).admin()).rejects.toMatchObject({ code: "FORBIDDEN" });
      await expect(authorizationRouter.createCaller(context(actor("admin", true))).admin()).resolves.toBe(8);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("rejects ordinary accounts from library review permission procedures", async () => {
    await expect(authorizationRouter.createCaller(context(actor("user"))).reviewLibrary()).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(authorizationRouter.createCaller(context(actor("admin"))).reviewLibrary()).resolves.toBe(8);
  });
});
