import { afterEach, describe, expect, it } from "vitest";
import { isTrustedRequestOrigin } from "./security";

function request(protocol: string, host: string, headers: Record<string, string>) {
  return {
    protocol,
    get(name: string) {
      return headers[name.toLowerCase()] ?? (name.toLowerCase() === "host" ? host : undefined);
    },
  };
}

describe("CSRF origin validation", () => {
  afterEach(() => {
    delete process.env.MIHWAR_TRUSTED_ORIGINS;
    delete process.env.MIHWAR_DOMAIN;
  });

  it("accepts the same public origin as seen behind the trusted reverse proxy", () => {
    expect(isTrustedRequestOrigin(request("https", "mihwar-edu.com", {
      origin: "https://mihwar-edu.com",
      "x-forwarded-host": "internal:3000",
    }))).toBe(true);
  });

  it("accepts a same-origin Referer when Origin is absent", () => {
    expect(isTrustedRequestOrigin(request("https", "mihwar-edu.com", {
      referer: "https://mihwar-edu.com/login",
    }))).toBe(true);
  });

  it("rejects cross-origin, malformed, and missing browser origin headers", () => {
    expect(isTrustedRequestOrigin(request("https", "mihwar-edu.com", {
      origin: "https://attacker.example",
    }))).toBe(false);
    expect(isTrustedRequestOrigin(request("https", "mihwar-edu.com", {
      origin: "javascript:alert(1)",
    }))).toBe(false);
    expect(isTrustedRequestOrigin(request("https", "mihwar-edu.com", {
      origin: "https://mihwar-edu.com/attacker-path",
    }))).toBe(false);
    expect(isTrustedRequestOrigin(request("https", "mihwar-edu.com", {
      origin: "http://mihwar-edu.com",
    }))).toBe(false);
    expect(isTrustedRequestOrigin(request("https", "mihwar-edu.com", {}))).toBe(false);
  });

  it("only allows explicitly configured cross-origin frontends", () => {
    process.env.MIHWAR_TRUSTED_ORIGINS = "https://app.mihwar-edu.com";
    expect(isTrustedRequestOrigin(request("https", "mihwar-edu.com", {
      origin: "https://app.mihwar-edu.com",
    }))).toBe(true);
    expect(isTrustedRequestOrigin(request("https", "mihwar-edu.com", {
      origin: "https://evil.mihwar-edu.com",
    }))).toBe(false);
  });
});
