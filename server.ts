import "dotenv/config";
import express from "express";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { appRouter } from "./server/routers";
import { createContext } from "./server/_core/context";
import { registerStandaloneAuthRoutes } from "./server/_core/standaloneAuth";
import { registerStorageProxy } from "./server/_core/storageProxy";
import { publicPlatformScript } from "./server/_core/publicConfig";
import { registerPaymobWebhook } from "./server/_core/paymob";
import { requireCsrf } from "./server/_core/security";
import { ENV } from "./server/_core/env";
import { sql } from "drizzle-orm";
import { getDb } from "./server/db";
import { checkStorageConnection } from "./server/storage";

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

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use(requireCsrf);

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
