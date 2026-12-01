import { afterEach, describe, expect, it } from "vitest";
import { decryptTotpSecret, encryptTotpSecret } from "./totpSecretVault";

describe("TOTP secret encryption", () => {
  const originalSecret = process.env.SESSION_SECRET;
  afterEach(() => {
    if (originalSecret === undefined) delete process.env.SESSION_SECRET;
    else process.env.SESSION_SECRET = originalSecret;
  });

  it("encrypts and decrypts with authenticated ciphertext", () => {
    process.env.SESSION_SECRET = "a".repeat(64);
    const encrypted = encryptTotpSecret("JBSWY3DPEHPK3PXP");
    expect(encrypted).not.toContain("JBSWY3DPEHPK3PXP");
    expect(decryptTotpSecret(encrypted)).toEqual({ secret: "JBSWY3DPEHPK3PXP", legacyPlaintext: false });
    const parts = encrypted.split(":");
    parts[3] = `${parts[3][0] === "A" ? "B" : "A"}${parts[3].slice(1)}`;
    const tampered = parts.join(":");
    expect(() => decryptTotpSecret(tampered)).toThrow();
  });

  it("marks unencrypted values for compatible migration after successful authentication", () => {
    expect(decryptTotpSecret("JBSWY3DPEHPK3PXP")).toEqual({
      secret: "JBSWY3DPEHPK3PXP",
      legacyPlaintext: true,
    });
  });
});
