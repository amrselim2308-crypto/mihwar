import { createHmac } from "node:crypto";
import { and, eq, isNull, lt, or, sql } from "drizzle-orm";
import { authRateLimits } from "../../drizzle/schema.js";
import type { getDb } from "../db.js";

const WINDOW_MS = 10 * 60_000;
let lastCleanupAt = 0;
type Database = NonNullable<Awaited<ReturnType<typeof getDb>>>;

function hashBucketKey(key: string) {
  const hashKey = process.env.SESSION_SECRET || process.env.DATABASE_URL || "local-development-rate-limit";
  return createHmac("sha256", hashKey).update(key, "utf8").digest("hex");
}

export async function incrementAuthRateLimit(database: Database, bucketKey: string, windowMs = WINDOW_MS) {
  const hashedKey = hashBucketKey(bucketKey);
  const now = new Date();
  const cutoff = new Date(now.getTime() - windowMs);
  await database.insert(authRateLimits).values({
    bucketKey: hashedKey,
    hitCount: 1,
    windowStartedAt: now,
  }).onDuplicateKeyUpdate({
    set: {
      hitCount: sql`CASE WHEN ${authRateLimits.windowStartedAt} <= ${cutoff} THEN 1 ELSE ${authRateLimits.hitCount} + 1 END`,
      windowStartedAt: sql`CASE WHEN ${authRateLimits.windowStartedAt} <= ${cutoff} THEN ${now} ELSE ${authRateLimits.windowStartedAt} END`,
      lockedUntil: sql`CASE WHEN ${authRateLimits.lockedUntil} <= ${now} THEN NULL ELSE ${authRateLimits.lockedUntil} END`,
    },
  });

  const rows = await database.select().from(authRateLimits).where(eq(authRateLimits.bucketKey, hashedKey)).limit(1);
  const row = rows[0];

  if (now.getTime() - lastCleanupAt > 60_000) {
    lastCleanupAt = now.getTime();
    const expiredBefore = new Date(now.getTime() - 24 * 60 * 60_000);
    await database.delete(authRateLimits).where(and(
      lt(authRateLimits.windowStartedAt, expiredBefore),
      or(isNull(authRateLimits.lockedUntil), lt(authRateLimits.lockedUntil, now)),
    ));
  }
  return row as { hitCount: number; lockedUntil: Date | null } | undefined;
}

export async function isLoginLocked(database: Database, email: string) {
  const rows = await database.select({ lockedUntil: authRateLimits.lockedUntil })
    .from(authRateLimits)
    .where(eq(authRateLimits.bucketKey, hashBucketKey(`login-account:${email}`)))
    .limit(1);
  return Boolean(rows[0]?.lockedUntil && rows[0].lockedUntil > new Date());
}

export async function recordLoginFailure(database: Database, email: string) {
  const key = `login-account:${email}`;
  const state = await incrementAuthRateLimit(database, key, 15 * 60_000);
  if (state && state.hitCount >= 5 && (!state.lockedUntil || state.lockedUntil <= new Date())) {
    await database.update(authRateLimits)
      .set({ lockedUntil: new Date(Date.now() + 15 * 60_000) })
      .where(eq(authRateLimits.bucketKey, hashBucketKey(key)));
  }
  return state?.hitCount ?? 0;
}

export async function clearLoginFailures(database: Database, email: string) {
  await database.delete(authRateLimits).where(eq(authRateLimits.bucketKey, hashBucketKey(`login-account:${email}`)));
}

export async function isRequestRateLimited(database: Database, req: { ip: string | undefined; path: string }, limit = 12) {
  const state = await incrementAuthRateLimit(database, `request:${req.ip ?? "unknown"}:${req.path}`);
  return (state?.hitCount ?? 0) > limit;
}
