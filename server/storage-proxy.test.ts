import { createServer, type Server } from "node:http";
import express from "express";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { registerStorageProxy } from "./_core/storageProxy";

describe("private storage legacy routes", () => {
  let server: Server;
  let baseUrl: string;

  beforeAll(async () => {
    const app = express();
    registerStorageProxy(app);
    server = createServer(app);
    await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("Storage proxy test server did not start");
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  });

  it.each(["/storage/private/teacher-document.pdf", "/manus-storage/private/teacher-document.pdf"])(
    "does not proxy raw storage keys at %s",
    async path => {
      const response = await fetch(`${baseUrl}${path}`);
      expect(response.status).toBe(410);
      expect(response.headers.get("cache-control")).toContain("no-store");
    },
  );
});
