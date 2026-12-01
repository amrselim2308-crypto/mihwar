import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

const PREFIX = "enc:v1:";

function getEncryptionKey() {
  const secret = process.env.SESSION_SECRET ?? "";
  if (secret.length < 64) throw new Error("SESSION_SECRET must contain at least 64 characters to encrypt MFA secrets");
  return createHash("sha256").update(`mihwar-mfa:${secret}`, "utf8").digest();
}

export function encryptTotpSecret(secret: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getEncryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(secret, "utf8"), cipher.final()]);
  return `${PREFIX}${iv.toString("base64url")}:${cipher.getAuthTag().toString("base64url")}:${ciphertext.toString("base64url")}`;
}

export function decryptTotpSecret(value: string) {
  if (!value.startsWith(PREFIX)) return { secret: value, legacyPlaintext: true };
  const [ivValue, tagValue, ciphertextValue] = value.slice(PREFIX.length).split(":");
  if (!ivValue || !tagValue || !ciphertextValue) throw new Error("Stored MFA secret is malformed");
  const decipher = createDecipheriv("aes-256-gcm", getEncryptionKey(), Buffer.from(ivValue, "base64url"));
  decipher.setAuthTag(Buffer.from(tagValue, "base64url"));
  const secret = Buffer.concat([
    decipher.update(Buffer.from(ciphertextValue, "base64url")),
    decipher.final(),
  ]).toString("utf8");
  return { secret, legacyPlaintext: false };
}
