import { randomUUID } from "node:crypto";
import { DeleteObjectCommand, GetObjectCommand, HeadBucketCommand, HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { ENV } from "./_core/env.js";

let s3: S3Client | null = null;
let publicS3: S3Client | null = null;

function normalizeKey(relKey: string): string {
  const key = relKey.replace(/^\/+/, "").replace(/\\/g, "/");
  if (!key || key.split("/").some(part => part === ".." || part === ".")) {
    throw new Error("Invalid storage key");
  }
  return key;
}

function appendHashSuffix(relKey: string): string {
  const key = normalizeKey(relKey);
  const hash = randomUUID().replace(/-/g, "").slice(0, 8);
  const lastDot = key.lastIndexOf(".");
  if (lastDot === -1) return `${key}_${hash}`;
  return `${key.slice(0, lastDot)}_${hash}${key.slice(lastDot)}`;
}

function getS3(forPublicUrls = false): S3Client {
  if (forPublicUrls && publicS3) return publicS3;
  if (!forPublicUrls && s3) return s3;
  if (!ENV.s3Bucket || !ENV.s3Region || !ENV.s3AccessKeyId || !ENV.s3SecretAccessKey) {
    throw new Error("S3 storage is not configured. Set S3_BUCKET, S3_REGION, S3_ACCESS_KEY_ID and S3_SECRET_ACCESS_KEY.");
  }
  const client = new S3Client({
    region: ENV.s3Region,
    endpoint: (forPublicUrls ? ENV.s3PublicEndpoint : ENV.s3Endpoint) || undefined,
    forcePathStyle: ENV.s3ForcePathStyle,
    credentials: {
      accessKeyId: ENV.s3AccessKeyId,
      secretAccessKey: ENV.s3SecretAccessKey,
    },
  });
  if (forPublicUrls) publicS3 = client;
  else s3 = client;
  return client;
}

export async function storagePut(
  relKey: string,
  data: Buffer | Uint8Array | string,
  contentType = "application/octet-stream",
): Promise<{ key: string; url: string }> {
  const key = appendHashSuffix(relKey);
  await getS3().send(new PutObjectCommand({
    Bucket: ENV.s3Bucket,
    Key: key,
    Body: typeof data === "string" ? Buffer.from(data) : data,
    ContentType: contentType,
    ServerSideEncryption: ENV.s3ServerSideEncryption ? "AES256" : undefined,
  }));
  return { key, url: await storageGetSignedUrl(key) };
}

/**
 * Create a short-lived, content-type-bound upload URL for a server-generated
 * private object key. Callers must never accept an object key from the browser.
 */
export async function storageCreateSignedUploadUrl(
  relKey: string,
  contentType: string,
  expiresIn = 300,
): Promise<{ key: string; url: string; headers: Record<string, string> }> {
  const key = normalizeKey(relKey);
  if (!contentType || contentType.length > 120) throw new Error("Invalid upload content type");
  if (!Number.isInteger(expiresIn) || expiresIn < 60 || expiresIn > 600) {
    throw new Error("Invalid upload URL expiration");
  }
  const url = await getSignedUrl(getS3(true), new PutObjectCommand({
    Bucket: ENV.s3Bucket,
    Key: key,
    ContentType: contentType,
    ServerSideEncryption: ENV.s3ServerSideEncryption ? "AES256" : undefined,
  }), { expiresIn });
  const headers: Record<string, string> = { "Content-Type": contentType };
  if (ENV.s3ServerSideEncryption) headers["x-amz-server-side-encryption"] = "AES256";
  return { key, url, headers };
}

/** Read object metadata after upload; never treats a client-side claim as proof. */
export async function storageScanObject(relKey: string, contentType: string): Promise<"clean" | "infected"> {
  if (!ENV.malwareScanUrl || !ENV.malwareScanToken) throw new Error("Malware scanning is not configured");
  const key = normalizeKey(relKey);
  const object = await getS3().send(new GetObjectCommand({ Bucket: ENV.s3Bucket, Key: key }));
  if (!object.Body) throw new Error("Uploaded object is empty");
  const bytes = await object.Body.transformToByteArray();
  if (bytes.byteLength > 100 * 1024 * 1024) throw new Error("Uploaded object exceeds scanner limit");
  const validSignature = contentType === "application/pdf" ? Buffer.from(bytes).subarray(0, 5).toString("ascii") === "%PDF-"
    : contentType === "image/jpeg" ? bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
    : contentType === "image/png" ? Buffer.from(bytes).subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    : contentType === "video/mp4" ? Buffer.from(bytes).subarray(4, 8).toString("ascii") === "ftyp"
    : contentType === "video/webm" ? Buffer.from(bytes).subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3])) : false;
  if (!validSignature) throw new Error("Uploaded file signature does not match its declared type");
  const scannerUrl = new URL(ENV.malwareScanUrl);
  if (scannerUrl.protocol !== "https:") throw new Error("Malware scanner URL must use HTTPS");
  const response = await fetch(scannerUrl, {
    method: "POST",
    headers: { Authorization: `Bearer ${ENV.malwareScanToken}`, "Content-Type": contentType, "X-File-Name": key.split("/").at(-1) ?? "upload" },
    body: Buffer.from(bytes) as unknown as BodyInit,
    signal: AbortSignal.timeout(45_000),
  });
  if (!response.ok) throw new Error(`Malware scanner returned HTTP ${response.status}`);
  const result = await response.json() as { status?: string; clean?: boolean };
  if (result.status === "clean" || result.clean === true) return "clean";
  if (result.status === "infected" || result.clean === false) return "infected";
  throw new Error("Malware scanner returned an invalid result");
}

export async function storageHeadObject(relKey: string): Promise<{
  contentLength: number;
  contentType: string | undefined;
  etag: string | undefined;
}> {
  const key = normalizeKey(relKey);
  const result = await getS3().send(new HeadObjectCommand({ Bucket: ENV.s3Bucket, Key: key }));
  if (typeof result.ContentLength !== "number") throw new Error("Uploaded object has no verified size");
  return {
    contentLength: result.ContentLength,
    contentType: result.ContentType,
    etag: result.ETag,
  };
}

export async function storageDeleteObject(relKey: string): Promise<void> {
  const key = normalizeKey(relKey);
  await getS3().send(new DeleteObjectCommand({ Bucket: ENV.s3Bucket, Key: key }));
}

export async function storageGet(relKey: string): Promise<{ key: string; url: string }> {
  const key = normalizeKey(relKey);
  return { key, url: await storageGetSignedUrl(key) };
}

export async function storageGetSignedUrl(relKey: string): Promise<string> {
  const key = normalizeKey(relKey);
  return getSignedUrl(getS3(true), new GetObjectCommand({ Bucket: ENV.s3Bucket, Key: key }), { expiresIn: 300 });
}

/** Verify that the configured bucket is reachable with the runtime credentials. */
export async function checkStorageConnection(): Promise<boolean> {
  await getS3().send(new HeadBucketCommand({ Bucket: ENV.s3Bucket }));
  return true;
}
