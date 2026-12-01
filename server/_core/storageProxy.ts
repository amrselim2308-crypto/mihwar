import type { Express, Request, Response } from "express";

export function registerStorageProxy(app: Express) {
  const handler = async (req: Request, res: Response) => {
    res.set("Cache-Control", "private, no-store");
    res.status(410).json({ error: "Raw storage proxy access has been disabled." });
  };
  app.get("/storage/*", handler);
  // Backward compatibility for asset URLs already stored in existing records.
  app.get("/manus-storage/*", handler);
}
