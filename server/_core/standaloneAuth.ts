import { createHash, createHmac, randomUUID, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import type { Express, NextFunction, Request, Response } from "express";
import { and, eq, gt, isNull, sql } from "drizzle-orm";
import { COOKIE_NAME, ONE_DAY_MS } from "../../shared/const.js";
import { authCredentials, emailVerificationTokens, passwordResetTokens, users } from "../../drizzle/schema.js";
import { getDb } from "../db.js";
import { getSessionCookieOptions } from "./cookies.js";
import { sdk } from "./sdk.js";
import { generateTotpSecret, verifyTotp } from "./totp.js";
import { decryptTotpSecret, encryptTotpSecret } from "./totpSecretVault.js";
import { getPublicAppUrl, isEmailDeliveryConfigured, sendTransactionalEmail } from "./email.js";
import { clearLoginFailures, incrementAuthRateLimit, isLoginLocked, isRequestRateLimited, recordLoginFailure } from "./authRateLimit.js";
import { auditLog } from "../../drizzle/schema.js";

function deriveKey(password: string, salt: string, length: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, length, (error, derivedKey) => {
      if (error) reject(error);
      else resolve(derivedKey as Buffer);
    });
  });
}
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_RE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{12,200}$/;

function passwordIsStrong(password: string) {
  return PASSWORD_RE.test(password);
}

async function applyAuthRateLimit(req: Request, res: Response, database: NonNullable<Awaited<ReturnType<typeof getDb>>>, limit = 12) {
  if (!await isRequestRateLimited(database, req, limit)) return false;
  res.status(429).json({ error: "محاولات كثيرة. حاول لاحقاً." });
  return true;
}

function verificationEmailUrl(token: string) {
  const url = new URL("/verify-email", getPublicAppUrl("/"));
  url.searchParams.set("token", token);
  return url.toString();
}

async function sendEmailVerification(database: NonNullable<Awaited<ReturnType<typeof getDb>>>, userId: number, email: string) {
  if (!isEmailDeliveryConfigured()) return "not_configured" as const;
  const token = randomUUID().replace(/-/g, "") + randomUUID().replace(/-/g, "");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  await database.transaction(async tx => {
    await tx.update(emailVerificationTokens)
      .set({ usedAt: new Date() })
      .where(and(eq(emailVerificationTokens.userId, userId), isNull(emailVerificationTokens.usedAt)));
    await tx.insert(emailVerificationTokens).values({
      userId,
      tokenHash,
      expiresAt: new Date(Date.now() + 24 * 60 * 60_000),
    });
  });
  const link = verificationEmailUrl(token);
  await sendTransactionalEmail({
    to: email,
    subject: "تأكيد بريدك الإلكتروني في مِحور",
    text: `لتأكيد بريدك الإلكتروني، افتح الرابط التالي: ${link}`,
    html: `<p>لتأكيد بريدك الإلكتروني في مِحور، افتح <a href="${link}">هذا الرابط</a>.</p>`,
  });
  return "sent" as const;
}

async function hashPassword(password: string): Promise<string> {
  const salt = randomUUID().replace(/-/g, "");
  const derived = await deriveKey(password, salt, 64);
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

async function verifyPassword(password: string, encoded: string): Promise<boolean> {
  const [algorithm, salt, hash] = encoded.split("$");
  if (algorithm !== "scrypt" || !salt || !hash || !/^[a-f0-9]{128}$/i.test(hash)) return false;
  const expected = Buffer.from(hash, "hex");
  const actual = await deriveKey(password, salt, expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function setSession(res: Response, req: Request, token: string) {
  res.cookie(COOKIE_NAME, token, {
    ...getSessionCookieOptions(req),
    maxAge: ONE_DAY_MS,
  });
}

function normalizeEmail(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function logAuthFailure(res: Response, email: string, reason: "locked" | "credentials" | "mfa") {
  const requestId = res.getHeader("X-Request-Id");
  const sessionSecret = process.env.SESSION_SECRET;
  console.warn(JSON.stringify({
    level: "warn",
    event: "auth.login_failed",
    requestId: typeof requestId === "string" ? requestId : undefined,
    accountHash: sessionSecret ? createHmac("sha256", sessionSecret).update(email, "utf8").digest("hex") : undefined,
    reason,
  }));
}

function asyncRoute(handler: (req: Request, res: Response) => Promise<void>) {
  return (req: Request, res: Response, next: NextFunction) => {
    void handler(req, res).catch(next);
  };
}

function validBootstrapToken(candidate: unknown): boolean {
  const configured = process.env.BOOTSTRAP_ADMIN_TOKEN ?? "";
  if (typeof candidate !== "string" || configured.length < 32 || candidate.length !== configured.length) return false;
  return timingSafeEqual(Buffer.from(candidate), Buffer.from(configured));
}

export function registerStandaloneAuthRoutes(app: Express) {
  app.post("/api/auth/register", asyncRoute(async (req, res) => {
    const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (name.length < 2 || name.length > 160 || !EMAIL_RE.test(email) || email.length > 320 || !passwordIsStrong(password)) {
      res.status(400).json({ error: "أدخل اسماً صحيحاً وبريداً صالحاً وكلمة مرور من 12 حرفاً على الأقل تحتوي حرفاً كبيراً وصغيراً ورقماً." });
      return;
    }

    const database = await getDb();
    if (!database) { res.status(503).json({ error: "قاعدة البيانات غير متاحة حالياً." }); return; }
    if (await applyAuthRateLimit(req, res, database)) return;
    try {
      const existing = await database.select({ id: authCredentials.id }).from(authCredentials).where(eq(authCredentials.email, email)).limit(1);
      const existingUser = await database.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
      if (existing.length || existingUser.length) { res.status(409).json({ error: "هذا البريد مسجل بالفعل." }); return; }

      const openId = `mihwar_${randomUUID().replace(/-/g, "")}`;
      const bootstrapEmail = normalizeEmail(process.env.BOOTSTRAP_ADMIN_EMAIL);
      const role = bootstrapEmail && bootstrapEmail === email && validBootstrapToken(req.body?.adminSetupToken)
        ? "admin" as const
        : "user" as const;
      const createdUser = await database.transaction(async tx => {
        await tx.insert(users).values({ openId, name, email, loginMethod: "email", role, lastSignedIn: new Date() });
        const [record] = await tx.select().from(users).where(eq(users.openId, openId)).limit(1);
        if (!record) throw new Error("User record was not created");
        await tx.insert(authCredentials).values({ userId: record.id, email, passwordHash: await hashPassword(password) });
        if (role === "admin") {
          await tx.insert(auditLog).values({
            actorUserId: record.id,
            action: "admin.bootstrap_provisioned",
            entityType: "user",
            entityId: String(record.id),
            outcome: "success",
            requestId: req.get("X-Request-Id")?.slice(0, 64) ?? null,
            ipAddress: req.ip?.slice(0, 64) ?? null,
          });
        }
        return record;
      });
      const token = await sdk.createSessionToken(openId, { name, expiresInMs: ONE_DAY_MS });
      setSession(res, req, token);
      let emailVerification: "sent" | "not_configured" | "delivery_failed" = "not_configured";
      try {
        if (isEmailDeliveryConfigured()) {
          emailVerification = await sendEmailVerification(database, createdUser.id, email);
        }
      } catch {
        emailVerification = "delivery_failed";
        console.error(JSON.stringify({ event: "auth.email_delivery_failed", purpose: "email_verification" }));
      }
      res.status(201).json({ success: true, emailVerification, user: { id: createdUser.id, name, email, role } });
      return;
    } catch (error) {
      console.error(JSON.stringify({ level: "error", event: "auth.registration_failed", errorType: error instanceof Error ? error.name : "UnknownError" }));
      res.status(500).json({ error: "تعذر إنشاء الحساب. حاول مرة أخرى." });
      return;
    }
  }));

  app.post("/api/auth/login", asyncRoute(async (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (!EMAIL_RE.test(email) || !password) { res.status(400).json({ error: "تحقق من البريد الإلكتروني وكلمة المرور." }); return; }
    const database = await getDb();
    if (!database) { res.status(503).json({ error: "قاعدة البيانات غير متاحة حالياً." }); return; }
    if (await applyAuthRateLimit(req, res, database)) return;
    try {
      if (await isLoginLocked(database, email)) {
        logAuthFailure(res, email, "locked");
        res.status(429).json({ error: "تم قفل الحساب مؤقتاً بسبب محاولات فاشلة متكررة." });
        return;
      }
      const rows = await database.select({ user: users, credential: authCredentials })
        .from(authCredentials)
        .innerJoin(users, eq(authCredentials.userId, users.id))
        .where(eq(authCredentials.email, email)).limit(1);
      const row = rows[0];
      if (!row || !(await verifyPassword(password, row.credential.passwordHash))) {
        await recordLoginFailure(database, email);
        logAuthFailure(res, email, "credentials");
        res.status(401).json({ error: "البريد الإلكتروني أو كلمة المرور غير صحيحة." });
        return;
      }
      if (row.user.mfaEnabled) {
        const code = typeof req.body?.mfaCode === "string" ? req.body.mfaCode.trim() : "";
        let secret: string | null = null;
        try {
          secret = row.user.mfaSecret ? decryptTotpSecret(row.user.mfaSecret).secret : null;
        } catch {
          console.error(JSON.stringify({ event: "auth.mfa_secret_decryption_failed", userId: row.user.id }));
        }
        if (!secret || !verifyTotp(secret, code)) {
          await recordLoginFailure(database, email);
          logAuthFailure(res, email, "mfa");
          res.status(401).json({ error: "رمز المصادقة متعددة العوامل غير صحيح." });
          return;
        }
        if (row.user.mfaSecret && !row.user.mfaSecret.startsWith("enc:v1:")) {
          await database.update(users).set({ mfaSecret: encryptTotpSecret(secret) }).where(eq(users.id, row.user.id));
        }
      }
      await clearLoginFailures(database, email);
      await database.update(users).set({ lastSignedIn: new Date() }).where(eq(users.id, row.user.id));
      const token = await sdk.createSessionToken(row.user.openId, { name: row.user.name || "", expiresInMs: ONE_DAY_MS });
      setSession(res, req, token);
      res.json({ success: true, user: { id: row.user.id, name: row.user.name, email: row.user.email, role: row.user.role } });
      return;
    } catch (error) {
      console.error(JSON.stringify({ level: "error", event: "auth.login_error", errorType: error instanceof Error ? error.name : "UnknownError" }));
      res.status(500).json({ error: "تعذر تسجيل الدخول حالياً." });
      return;
    }
  }));

  app.post("/api/auth/logout", (req, res) => {
    const forwardedProto = req.get("x-forwarded-proto")?.split(",")[0]?.trim();
    res.clearCookie(COOKIE_NAME, { path: "/", sameSite: "lax", secure: req.secure || forwardedProto === "https" });
    res.json({ success: true });
  });

  app.post("/api/auth/logout-all", asyncRoute(async (req, res) => {
    let user;
    try {
      user = await sdk.authenticateRequest(req);
    } catch {
      res.status(401).json({ error: "الجلسة غير صالحة." });
      return;
    }
    const database = await getDb();
    if (!database) { res.status(503).json({ error: "قاعدة البيانات غير متاحة." }); return; }
    await database.update(users)
      .set({ sessionEpoch: sql`${users.sessionEpoch} + 1` })
      .where(eq(users.id, user.id));
    const forwardedProto = req.get("x-forwarded-proto")?.split(",")[0]?.trim();
    res.clearCookie(COOKIE_NAME, { path: "/", sameSite: "lax", secure: req.secure || forwardedProto === "https" });
    res.json({ success: true });
  }));

  app.post("/api/auth/mfa/setup", asyncRoute(async (req, res) => {
    let user;
    try {
      user = await sdk.authenticateRequest(req);
    } catch {
      res.status(401).json({ error: "يجب تسجيل الدخول." });
      return;
    }
    if (user.role !== "admin") { res.status(403).json({ error: "المصادقة متعددة العوامل متاحة للحسابات الإدارية في هذه المرحلة." }); return; }
    if (user.mfaEnabled) { res.status(409).json({ error: "المصادقة متعددة العوامل مفعلة بالفعل لهذا الحساب." }); return; }
    const database = await getDb();
    if (!database) { res.status(503).json({ error: "قاعدة البيانات غير متاحة." }); return; }
    if (await applyAuthRateLimit(req, res, database, 5)) return;
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    const credentials = await database.select().from(authCredentials).where(eq(authCredentials.userId, user.id)).limit(1);
    if (!credentials[0] || !(await verifyPassword(password, credentials[0].passwordHash))) {
      res.status(401).json({ error: "أدخل كلمة المرور الحالية لإعداد المصادقة متعددة العوامل." });
      return;
    }
    const secret = generateTotpSecret();
    await database.update(users).set({ mfaSecret: encryptTotpSecret(secret), mfaEnabled: false }).where(eq(users.id, user.id));
    await database.insert(auditLog).values({
      actorUserId: user.id,
      action: "admin.mfa_setup_started",
      entityType: "user",
      entityId: String(user.id),
      outcome: "success",
      requestId: req.get("X-Request-Id")?.slice(0, 64) ?? null,
      ipAddress: req.ip?.slice(0, 64) ?? null,
    });
    const account = encodeURIComponent(`Mihwar:${user.email ?? user.openId}`);
    const otpauthUrl = `otpauth://totp/${account}?secret=${secret}&issuer=Mihwar&algorithm=SHA1&digits=6&period=30`;
    res.json({ secret, otpauthUrl, digits: 6, period: 30 });
  }));

  app.post("/api/auth/mfa/verify", asyncRoute(async (req, res) => {
    let user;
    try {
      user = await sdk.authenticateRequest(req);
    } catch {
      res.status(401).json({ error: "يجب تسجيل الدخول." });
      return;
    }
    if (user.role !== "admin") { res.status(403).json({ error: "الحساب غير إداري." }); return; }
    const database = await getDb();
    if (!database) { res.status(503).json({ error: "قاعدة البيانات غير متاحة." }); return; }
    if (await applyAuthRateLimit(req, res, database, 5)) return;
    const row = await database.select({ mfaSecret: users.mfaSecret }).from(users).where(eq(users.id, user.id)).limit(1);
    const code = typeof req.body?.code === "string" ? req.body.code.trim() : "";
    let secret: string | null = null;
    try {
      secret = row[0]?.mfaSecret ? decryptTotpSecret(row[0].mfaSecret).secret : null;
    } catch {
      console.error(JSON.stringify({ event: "auth.mfa_secret_decryption_failed", userId: user.id }));
    }
    if (!secret || !verifyTotp(secret, code)) {
      await recordLoginFailure(database, user.email ?? user.openId);
      res.status(400).json({ error: "رمز المصادقة غير صحيح." });
      return;
    }
    await database.update(users).set({ mfaEnabled: true }).where(eq(users.id, user.id));
    await database.insert(auditLog).values({
      actorUserId: user.id,
      action: "admin.mfa_enabled",
      entityType: "user",
      entityId: String(user.id),
      outcome: "success",
      requestId: req.get("X-Request-Id")?.slice(0, 64) ?? null,
      ipAddress: req.ip?.slice(0, 64) ?? null,
    });
    res.json({ success: true });
  }));

  app.post("/api/auth/password-reset/request", asyncRoute(async (req, res) => {
    const email = normalizeEmail(req.body?.email);
    const database = await getDb();
    if (!database) { res.status(503).json({ error: "قاعدة البيانات غير متاحة." }); return; }
    if (await applyAuthRateLimit(req, res, database, 5)) return;
    if (!isEmailDeliveryConfigured()) {
      res.status(503).json({ error: "خدمة البريد الإلكتروني غير مهيأة لاستعادة الحساب." });
      return;
    }
    if (!EMAIL_RE.test(email) || email.length > 320) {
      res.status(202).json({ success: true, message: "إذا كان البريد مسجلاً فسيتم إرسال تعليمات الاستعادة." });
      return;
    }
    const rows = await database.select({ userId: authCredentials.userId })
      .from(authCredentials)
      .where(eq(authCredentials.email, email))
      .limit(1);
    if (rows[0]) {
      const token = randomUUID().replace(/-/g, "") + randomUUID().replace(/-/g, "");
      const tokenHash = createHash("sha256").update(token).digest("hex");
      await database.transaction(async tx => {
        await tx.update(passwordResetTokens)
          .set({ usedAt: new Date() })
          .where(and(eq(passwordResetTokens.userId, rows[0].userId), isNull(passwordResetTokens.usedAt)));
        await tx.insert(passwordResetTokens).values({
          userId: rows[0].userId,
          tokenHash,
          expiresAt: new Date(Date.now() + 60 * 60_000),
        });
      });
      const url = new URL("/reset-password", getPublicAppUrl("/"));
      url.searchParams.set("token", token);
      try {
        await sendTransactionalEmail({
          to: email,
          subject: "استعادة كلمة مرور مِحور",
          text: `لاستعادة كلمة المرور، افتح الرابط التالي خلال ساعة: ${url.toString()}`,
          html: `<p>لاستعادة كلمة مرور مِحور، افتح <a href="${url.toString()}">هذا الرابط</a> خلال ساعة.</p>`,
        });
      } catch (error) {
        await database.update(passwordResetTokens).set({ usedAt: new Date() })
          .where(eq(passwordResetTokens.tokenHash, tokenHash));
        console.error(JSON.stringify({ event: "auth.email_delivery_failed", purpose: "password_reset", error: error instanceof Error ? error.message : "unknown" }));
      }
    }
    res.status(202).json({ success: true, message: "إذا كان البريد مسجلاً فسيتم إرسال تعليمات الاستعادة." });
  }));

  app.post("/api/auth/password-reset/confirm", asyncRoute(async (req, res) => {
    const token = typeof req.body?.token === "string" ? req.body.token : "";
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (!token || !passwordIsStrong(password)) { res.status(400).json({ error: "رمز الاستعادة وكلمة مرور قوية مطلوبان." }); return; }
    const database = await getDb();
    if (!database) { res.status(503).json({ error: "قاعدة البيانات غير متاحة." }); return; }
    if (await applyAuthRateLimit(req, res, database, 5)) return;
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const rows = await database.select().from(passwordResetTokens).where(eq(passwordResetTokens.tokenHash, tokenHash)).limit(1);
    const reset = rows[0];
    if (!reset || reset.usedAt || reset.expiresAt <= new Date()) { res.status(400).json({ error: "رمز الاستعادة غير صالح أو منتهي." }); return; }
    try {
      await database.transaction(async tx => {
        const claimed = await tx.update(passwordResetTokens).set({ usedAt: new Date() }).where(and(
          eq(passwordResetTokens.id, reset.id),
          isNull(passwordResetTokens.usedAt),
          gt(passwordResetTokens.expiresAt, new Date()),
        ));
        if (!claimed[0].affectedRows) throw new Error("Password reset token has already been used");
        await tx.update(authCredentials).set({ passwordHash: await hashPassword(password), updatedAt: new Date() }).where(eq(authCredentials.userId, reset.userId));
        await tx.update(users).set({ sessionEpoch: sql`${users.sessionEpoch} + 1` }).where(eq(users.id, reset.userId));
        await tx.insert(auditLog).values({
          actorUserId: reset.userId,
          action: "auth.password_reset_completed",
          entityType: "user",
          entityId: String(reset.userId),
          outcome: "success",
          requestId: req.get("X-Request-Id")?.slice(0, 64) ?? null,
          ipAddress: req.ip?.slice(0, 64) ?? null,
        });
      });
    } catch (error) {
      if (error instanceof Error && error.message === "Password reset token has already been used") {
        res.status(400).json({ error: "رمز الاستعادة غير صالح أو منتهي." });
        return;
      }
      console.error(JSON.stringify({ event: "auth.password_reset_failed", error: error instanceof Error ? error.message : "unknown" }));
      res.status(500).json({ error: "تعذر تحديث كلمة المرور حالياً." });
      return;
    }
    res.json({ success: true });
  }));

  app.post("/api/auth/email-verification/request", asyncRoute(async (req, res) => {
    let user;
    try {
      user = await sdk.authenticateRequest(req);
    } catch {
      res.status(401).json({ error: "يجب تسجيل الدخول." });
      return;
    }
    const database = await getDb();
    if (!database) { res.status(503).json({ error: "قاعدة البيانات غير متاحة." }); return; }
    if (await applyAuthRateLimit(req, res, database, 5)) return;
    if (!user.email) { res.status(400).json({ error: "لا يوجد بريد إلكتروني صالح مرتبط بالحساب." }); return; }
    if (!isEmailDeliveryConfigured()) { res.status(503).json({ error: "خدمة البريد الإلكتروني غير مهيأة." }); return; }
    await sendEmailVerification(database, user.id, user.email);
    res.status(202).json({ success: true, message: "تم إرسال رابط تأكيد البريد إذا كان العنوان صالحاً." });
  }));

  app.post("/api/auth/email-verification/confirm", asyncRoute(async (req, res) => {
    const token = typeof req.body?.token === "string" ? req.body.token : "";
    if (!token) { res.status(400).json({ error: "رمز التأكيد مطلوب." }); return; }
    const database = await getDb();
    if (!database) { res.status(503).json({ error: "قاعدة البيانات غير متاحة." }); return; }
    if (await applyAuthRateLimit(req, res, database, 5)) return;
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const rows = await database.select().from(emailVerificationTokens).where(eq(emailVerificationTokens.tokenHash, tokenHash)).limit(1);
    const verification = rows[0];
    if (!verification || verification.usedAt || verification.expiresAt <= new Date()) {
      res.status(400).json({ error: "رمز التأكيد غير صالح أو منتهي." });
      return;
    }
    try {
      await database.transaction(async tx => {
        const claimed = await tx.update(emailVerificationTokens).set({ usedAt: new Date() }).where(and(
          eq(emailVerificationTokens.id, verification.id),
          isNull(emailVerificationTokens.usedAt),
          gt(emailVerificationTokens.expiresAt, new Date()),
        ));
        if (!claimed[0].affectedRows) throw new Error("Email verification token has already been used");
        await tx.update(users).set({ emailVerifiedAt: new Date() }).where(eq(users.id, verification.userId));
        await tx.insert(auditLog).values({
          actorUserId: verification.userId,
          action: "auth.email_verified",
          entityType: "user",
          entityId: String(verification.userId),
          outcome: "success",
          requestId: req.get("X-Request-Id")?.slice(0, 64) ?? null,
          ipAddress: req.ip?.slice(0, 64) ?? null,
        });
      });
    } catch (error) {
      if (error instanceof Error && error.message === "Email verification token has already been used") {
        res.status(400).json({ error: "رمز التأكيد غير صالح أو منتهي." });
        return;
      }
      console.error(JSON.stringify({ event: "auth.email_verification_failed", error: error instanceof Error ? error.message : "unknown" }));
      res.status(500).json({ error: "تعذر تأكيد البريد الإلكتروني حالياً." });
      return;
    }
    res.json({ success: true });
  }));
}
