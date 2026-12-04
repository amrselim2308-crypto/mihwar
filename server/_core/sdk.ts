import { COOKIE_NAME, ONE_DAY_MS } from "../../shared/const.js";
import { ForbiddenError } from "../../shared/_core/errors.js";
import { parse as parseCookieHeader } from "cookie";
import type { Request } from "express";
import { SignJWT, jwtVerify } from "jose";
import type { User } from "../../drizzle/schema.js";
import * as db from "../db.js";
import { ENV } from "./env.js";
import { randomUUID } from "node:crypto";
import { eq, and } from "drizzle-orm";
import { revokedSessions, users } from "../../drizzle/schema.js";
import { getDb } from "../db.js";

export type SessionPayload = {
  openId: string;
  appId: string;
  name: string;
  sessionId: string;
  sessionEpoch: number;
};

export type AuthenticatedUser = User;

class SDKServer {
  private getSessionSecret(): Uint8Array {
    const secret = ENV.cookieSecret;
    if (!secret || secret.length < 64) {
      throw new Error("SESSION_SECRET must contain at least 64 characters");
    }
    return new TextEncoder().encode(secret);
  }

  async createSessionToken(
    openId: string,
    options: { expiresInMs?: number; name?: string } = {},
  ): Promise<string> {
    const database = await getDb();
    const rows = database ? await database.select({ sessionEpoch: users.sessionEpoch }).from(users).where(eq(users.openId, openId)).limit(1) : [];
    return this.signSession({
      openId,
      appId: ENV.appId,
      name: options.name || "",
      sessionId: randomUUID(),
      sessionEpoch: rows[0]?.sessionEpoch ?? 0,
    }, options);
  }

  async signSession(
    payload: SessionPayload,
    options: { expiresInMs?: number } = {},
  ): Promise<string> {
    const issuedAt = Date.now();
    const expiresInMs = options.expiresInMs ?? ONE_DAY_MS;
    const expirationSeconds = Math.floor((issuedAt + expiresInMs) / 1000);
    return new SignJWT({ openId: payload.openId, appId: payload.appId, name: payload.name, sessionId: payload.sessionId, sessionEpoch: payload.sessionEpoch })
      .setProtectedHeader({ alg: "HS256", typ: "JWT" })
      .setIssuedAt(Math.floor(issuedAt / 1000))
      .setExpirationTime(expirationSeconds)
      .sign(this.getSessionSecret());
  }

  async verifySession(cookieValue: string | undefined | null): Promise<SessionPayload | null> {
    if (!cookieValue) return null;
    try {
      const { payload } = await jwtVerify(cookieValue, this.getSessionSecret(), { algorithms: ["HS256"] });
      const { openId, appId, name, sessionId, sessionEpoch } = payload as Record<string, unknown>;
      if (typeof openId !== "string" || !openId || appId !== ENV.appId || typeof name !== "string" || typeof sessionId !== "string" || !sessionId || typeof sessionEpoch !== "number") return null;
      return { openId, appId: String(appId), name, sessionId, sessionEpoch };
    } catch {
      return null;
    }
  }

  async authenticateRequest(req: Request): Promise<AuthenticatedUser> {
    const cookies = parseCookieHeader(req.headers.cookie ?? "");
    let sessionToken = cookies[COOKIE_NAME];
    if (!sessionToken && typeof req.headers.authorization === "string" && req.headers.authorization.startsWith("Bearer ")) {
      sessionToken = req.headers.authorization.slice(7);
    }
    const session = await this.verifySession(sessionToken);
    if (!session) throw ForbiddenError("Invalid session cookie");
    const user = await db.getUserByOpenId(session.openId);
    if (!user) throw ForbiddenError("User not found");
    if (session.sessionEpoch !== (user.sessionEpoch ?? 0)) throw ForbiddenError("Session revoked");
    const database = await getDb();
    if (database) {
      const revoked = await database.select({ id: revokedSessions.id }).from(revokedSessions)
        .where(and(eq(revokedSessions.userId, user.id), eq(revokedSessions.sessionId, session.sessionId))).limit(1);
      if (revoked.length) throw ForbiddenError("Session revoked");
    }
    return user;
  }
}

export const sdk = new SDKServer();
