import { NOT_ADMIN_ERR_MSG, UNAUTHED_ERR_MSG } from '../../shared/const.js';
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import type { TrpcContext } from "./context.js";
import { requirePermission, type Permission } from "./rbac.js";
import { getDb } from "../db.js";
import { incrementAuthRateLimit } from "./authRateLimit.js";

const t = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;

const requireUser = t.middleware(async opts => {
  const { ctx, next } = opts;

  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    },
  });
});

export const protectedProcedure = t.procedure.use(requireUser);

export const adminProcedure = t.procedure.use(
  t.middleware(async opts => {
    const { ctx, next } = opts;

    if (!ctx.user || ctx.user.role !== 'admin') {
      throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }
    if (process.env.NODE_ENV === "production" && !ctx.user.mfaEnabled) {
      throw new TRPCError({ code: "FORBIDDEN", message: "Enable multi-factor authentication before using administrator features" });
    }

    return next({
      ctx: {
        ...ctx,
        user: ctx.user,
      },
    });
  }),
);

export function permissionProcedure(permission: Permission) {
  return t.procedure.use(
    t.middleware(async opts => {
      requirePermission(opts.ctx.user, permission);
      return opts.next({ ctx: opts.ctx });
    }),
  );
}

function rateLimitMiddleware(limit: number, windowMs: number) {
  return t.middleware(async opts => {
    const database = await getDb();
    if (!database) {
      throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "Rate limiting is unavailable" });
    }
    const ip = opts.ctx.req.ip ?? "unknown";
    const state = await incrementAuthRateLimit(database, `trpc:${ip}:${opts.path}`, windowMs);
    if ((state?.hitCount ?? 0) > limit) {
      throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "Too many requests. Please try again later." });
    }
    return opts.next();
  });
}

export function rateLimitedProcedure(limit: number, windowMs = 10 * 60_000) {
  return t.procedure.use(rateLimitMiddleware(limit, windowMs));
}

export function rateLimitedProtectedProcedure(limit: number, windowMs = 10 * 60_000) {
  return protectedProcedure.use(rateLimitMiddleware(limit, windowMs));
}

export function rateLimitedAdminProcedure(limit: number, windowMs = 10 * 60_000) {
  return adminProcedure.use(rateLimitMiddleware(limit, windowMs));
}
