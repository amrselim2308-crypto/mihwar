import "dotenv/config";
import { createHash } from "node:crypto";
import mysql from "mysql2/promise";
import { storageGetSignedUrl, storagePut } from "../server/storage.ts";

const apply = process.argv.includes("--apply");
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error("DATABASE_URL is required.");
const parsedUrl = new URL(databaseUrl);
const databaseName = decodeURIComponent(parsedUrl.pathname.slice(1));
if (!["127.0.0.1", "localhost", "::1"].includes(parsedUrl.hostname)) {
  throw new Error("Legacy document transfer is restricted to a restored local database copy.");
}
if (!(databaseName.endsWith("_test") || databaseName.endsWith("_staging"))) {
  throw new Error("Refusing to transfer attachments from a database not suffixed _test or _staging.");
}
if (apply) {
  const bucketName = process.env.S3_BUCKET ?? "";
  const storageEndpoint = process.env.S3_ENDPOINT ? new URL(process.env.S3_ENDPOINT) : null;
  const publicStorageEndpoint = process.env.S3_PUBLIC_ENDPOINT ? new URL(process.env.S3_PUBLIC_ENDPOINT) : storageEndpoint;
  const testStorageHost = host => ["127.0.0.1", "localhost", "::1"].includes(host) || host.includes("staging");
  if (!/(?:-test|-staging)$/.test(bucketName) || !storageEndpoint || !publicStorageEndpoint
    || !testStorageHost(storageEndpoint.hostname) || !testStorageHost(publicStorageEndpoint.hostname)) {
    throw new Error("Attachment transfer requires a test/staging bucket and local/staging-only S3 endpoints.");
  }
  if (process.env.MIHWAR_ATTACHMENT_MIGRATION_CONFIRM !== "STAGING_ONLY") {
    throw new Error("For writes, set MIHWAR_ATTACHMENT_MIGRATION_CONFIRM=STAGING_ONLY.");
  }
}

const pool = mysql.createPool(databaseUrl);
const digest = bytes => createHash("sha256").update(bytes).digest("hex");
const extensions = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
};

try {
  const [rows] = await pool.execute(
    `SELECT id, originalName, mimeType, fileSize, fileContent, storageKey, contentSha256
     FROM teacher_public_application_documents
     ORDER BY id`,
  );
  const pending = rows.filter(row => !row.storageKey && row.fileContent);
  const missingSource = rows.filter(row => !row.storageKey && !row.fileContent);
  console.log(JSON.stringify({
    mode: apply ? "apply_non_destructive" : "dry_run",
    totalDocuments: rows.length,
    pendingCopies: pending.length,
    missingSource: missingSource.length,
    estimatedBytes: pending.reduce((total, row) => total + Number(row.fileSize), 0),
    originalsWillBeRetained: true,
  }));
  if (!apply) {
    console.log("Dry run only. Re-run against a restored local test/staging copy with --apply and the explicit confirmation variable.");
    process.exitCode = missingSource.length ? 2 : 0;
  } else {
    let copied = 0;
    for (const row of pending) {
      const source = Buffer.from(row.fileContent);
      if (source.length !== Number(row.fileSize)) throw new Error(`Document ${row.id} size does not match stored metadata.`);
      const sourceHash = digest(source);
      const extension = extensions[row.mimeType];
      if (!extension) throw new Error(`Document ${row.id} has an unsupported MIME type.`);

      const uploaded = await storagePut(
        `mihwar/teacher-applications/legacy/${row.id}-${sourceHash}.${extension}`,
        source,
        row.mimeType,
      );
      const signedUrl = await storageGetSignedUrl(uploaded.key);
      const response = await fetch(signedUrl, { signal: AbortSignal.timeout(15_000) });
      if (!response.ok) throw new Error(`Document ${row.id} object verification failed with HTTP ${response.status}.`);
      const downloaded = Buffer.from(await response.arrayBuffer());
      if (digest(downloaded) !== sourceHash) throw new Error(`Document ${row.id} checksum mismatch; the legacy BLOB was retained.`);

      const [updated] = await pool.execute(
        `UPDATE teacher_public_application_documents
         SET storageKey = ?, contentSha256 = ?, storageVerifiedAt = CURRENT_TIMESTAMP
         WHERE id = ? AND storageKey IS NULL AND fileContent IS NOT NULL`,
        [uploaded.key, sourceHash, row.id],
      );
      if (updated.affectedRows !== 1) throw new Error(`Document ${row.id} changed concurrently; inspect both copies before retrying.`);
      copied += 1;
    }
    console.log(JSON.stringify({ result: "verified", copied, legacyBlobsDeleted: 0 }));
    if (missingSource.length) process.exitCode = 2;
  }
} finally {
  await pool.end();
}
