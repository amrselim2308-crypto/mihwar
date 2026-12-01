import { describe, expect, it } from "vitest";
import { generateTotp, verifyTotp } from "./totp";

describe("TOTP verification", () => {
  const secret = "JBSWY3DPEHPK3PXP";
  const timestamp = 1_700_000_000_000;

  it("accepts valid codes within a one-step clock drift window", () => {
    expect(verifyTotp(secret, generateTotp(secret, timestamp), timestamp)).toBe(true);
    expect(verifyTotp(secret, generateTotp(secret, timestamp - 30_000), timestamp)).toBe(true);
    expect(verifyTotp(secret, generateTotp(secret, timestamp + 30_000), timestamp)).toBe(true);
  });

  it("rejects malformed or out-of-window codes", () => {
    expect(verifyTotp(secret, "12345", timestamp)).toBe(false);
    expect(verifyTotp(secret, generateTotp(secret, timestamp - 120_000), timestamp)).toBe(false);
  });
});
