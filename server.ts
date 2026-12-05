import "dotenv/config";
import express from "express";
import path from "node:path";
import { stat } from "node:fs/promises";
import { randomUUID, timingSafeEqual } from "node:crypto";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { appRouter } from "./server/routers.js";
import { createContext } from "./server/_core/context.js";
import { registerStandaloneAuthRoutes } from "./server/_core/standaloneAuth.js";
import { registerStorageProxy } from "./server/_core/storageProxy.js";
import { publicPlatformScript } from "./server/_core/publicConfig.js";
import { registerPaymobWebhook } from "./server/_core/paymob.js";
import { requireCsrf } from "./server/_core/security.js";
import { ENV } from "./server/_core/env.js";
import { sql } from "drizzle-orm";
import { deleteExpiredTeacherApplicationDocuments, getDb } from "./server/db.js";
import { checkStorageConnection } from "./server/storage.js";

/**
 * Vercel's Express runtime invokes this exported app for dynamic requests.
 * Static files are served by Vercel's CDN from the generated root public/
 * directory; only the two HTML shells are bundled for Express SPA fallback.
 */
const app = express();
app.set("trust proxy", 1);

app.use((req, res, next) => {
  const requestId = randomUUID();
  const startedAt = Date.now();
  res.setHeader("X-Request-Id", requestId);
  res.on("finish", () => {
    console.info(JSON.stringify({
      level: "info",
      event: "http.request",
      requestId,
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs: Date.now() - startedAt,
    }));
  });
  next();
});

app.use(express.json({ limit: "4.4mb" }));
app.use(express.urlencoded({ limit: "1mb", extended: true }));
app.use(requireCsrf);

app.get("/api/cron/teacher-application-retention", async (req, res) => {
  const secret = process.env.CRON_SECRET ?? "";
  const supplied = req.get("authorization") ?? "";
  const expected = secret ? `Bearer ${secret}` : "";
  if (secret.length < 32 || supplied.length !== expected.length
    || !timingSafeEqual(Buffer.from(supplied), Buffer.from(expected))) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  try {
    const result = await deleteExpiredTeacherApplicationDocuments();
    res.status(result.failed ? 503 : 200).json({ status: result.failed ? "partial" : "ok", ...result });
  } catch {
    res.status(503).json({ error: "Retention cleanup is temporarily unavailable" });
  }
});

app.get("/api/health", async (_req, res) => {
  const sessionConfigured = ENV.cookieSecret.length >= 64;
  let databaseConnected = false;
  let storageConnected = false;

  if (ENV.databaseUrl) {
    try {
      const db = await getDb();
      if (db) {
        await db.execute(sql`SELECT 1`);
        databaseConnected = true;
      }
    } catch {
      databaseConnected = false;
    }
  }

  if (ENV.s3Bucket && ENV.s3Region && ENV.s3AccessKeyId && ENV.s3SecretAccessKey && ENV.s3Endpoint) {
    try {
      await checkStorageConnection();
      storageConnected = true;
    } catch {
      storageConnected = false;
    }
  }

  const ready = sessionConfigured && databaseConnected && storageConnected;
  res.status(ready ? 200 : 503).json({
    status: ready ? "ok" : "degraded",
    runtime: "vercel-express",
    checks: { sessionConfigured, databaseConnected, storageConnected },
  });
});

app.get("/api/platform/config.js", (_req, res) => {
  res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
});

// Paymob callbacks perform their own HMAC verification and do not use browser CSRF.
registerPaymobWebhook(app);

// Keep the frontend available while provider settings are being configured.
// Database-backed API routes return a clear 503 instead of failing unpredictably.
app.use("/api", (req, res, next) => {
  if (req.path === "/health" || req.path === "/platform/config.js" || req.path === "/payments/paymob/webhook") {
    next();
    return;
  }
  const missing: string[] = [];
  if (!ENV.databaseUrl) missing.push("DATABASE_URL");
  if (ENV.cookieSecret.length < 64) missing.push("SESSION_SECRET (at least 64 characters)");
  if (missing.length) {
    res.status(503).json({
      error: "Backend configuration is incomplete.",
      code: "BACKEND_CONFIGURATION_REQUIRED",
      missing,
    });
    return;
  }
  next();
});

registerStandaloneAuthRoutes(app);
registerStorageProxy(app);
app.use(
  "/api/trpc",
  createExpressMiddleware({
    router: appRouter,
    createContext,
  })
);

const runtimeHtmlDir = path.join(process.cwd(), "public", "vercel-runtime");
const builtAssetsDir = path.join(process.cwd(), "public", "assets");
app.get("/assets/*", async (req, res) => {
  const relativePath = req.path.slice("/assets/".length);
  const assetPath = path.resolve(builtAssetsDir, relativePath);
  if (!assetPath.startsWith(`${builtAssetsDir}${path.sep}`)) {
    res.sendStatus(404);
    return;
  }
  try {
    if (!(await stat(assetPath)).isFile()) {
      res.sendStatus(404);
      return;
    }
  } catch {
    res.sendStatus(404);
    return;
  }
  res.sendFile(assetPath, { maxAge: "1y", immutable: true });
});
app.get("/", (_req, res) => {
  res.sendFile(path.join(runtimeHtmlDir, "home.html"));
});
app.get("/404", (_req, res) => {
  res.status(404).sendFile(path.join(runtimeHtmlDir, "index.html"));
});
app.use((_req, res) => {
  res.sendFile(path.join(runtimeHtmlDir, "index.html"));
});

app.use((error: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  const requestId = res.getHeader("X-Request-Id");
  console.error(JSON.stringify({
    level: "error",
    event: "http.unhandled_error",
    requestId: typeof requestId === "string" ? requestId : undefined,
    method: req.method,
    path: req.path,
    errorType: error instanceof Error ? error.name : "UnknownError",
  }));
  res.status(500).json({ error: "Internal server error", requestId });
});

export default app;
