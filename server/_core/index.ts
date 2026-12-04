import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerStandaloneAuthRoutes } from "./standaloneAuth.js";
import { registerStorageProxy } from "./storageProxy.js";
import { publicPlatformScript } from "./publicConfig.js";
import { registerPaymobWebhook } from "./paymob.js";
import { appRouter } from "../routers.js";
import { createContext } from "./context.js";
import { serveStatic, setupVite } from "./vite.js";
import { requireCsrf } from "./security.js";
import { randomUUID } from "node:crypto";

async function startServer() {
  if (process.env.NODE_ENV === "production") {
    if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 64) {
      throw new Error("SESSION_SECRET must contain at least 64 characters in production.");
    }
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required in production.");
  }
  const app = express();
  app.set("trust proxy", 1);
  const server = createServer(app);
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
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  app.use(requireCsrf);
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.get("/api/platform/config.js", (_req, res) => {
    res.set("Cache-Control", "no-store").type("application/javascript").send(publicPlatformScript());
  });
  registerPaymobWebhook(app);
  registerStandaloneAuthRoutes(app);
  registerStorageProxy(app);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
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

  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid PORT");
  server.on("error", error => { console.error("Server failed:", error.message); process.exit(1); });
  server.listen(port, "0.0.0.0", () => console.log(`Server listening on port ${port}`));
}

startServer().catch(error => { console.error(error); process.exit(1); });
