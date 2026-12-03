# Mihwar on Vercel

## Runtime layout

- Vercel serves the generated `public/` directory through its static CDN.
- The root `server.ts` exports the Express application. Vercel runs it as a Node.js Function for dynamic requests.
- `scripts/prepare-vercel-assets.mjs` copies the Vite output into `public/`, moves the SPA HTML shell into `public/vercel-runtime/index.html`, and preserves the Mihwar command-hub homepage as `public/vercel-runtime/home.html`.
- Express handles API routes and client-side route fallback. Static assets are served by Vercel's CDN.

## Required Preview environment

Configure these on the Vercel project before testing the backend. Use a dedicated test database and test bucket for Preview; do not point Preview at production data.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Connection string for an externally hosted MySQL database reachable from Vercel |
| `SESSION_SECRET` | Random secret with at least 64 characters |
| `S3_BUCKET` | Private object-storage bucket |
| `S3_REGION` | Region configured by the storage provider |
| `S3_ENDPOINT` | Server-side S3-compatible endpoint reachable from Vercel |
| `S3_PUBLIC_ENDPOINT` | Browser-reachable endpoint used to create signed upload and download URLs |
| `S3_ACCESS_KEY_ID` | S3-compatible access key |
| `S3_SECRET_ACCESS_KEY` | S3-compatible secret key |
| `MALWARE_SCAN_URL` | HTTPS endpoint implementing the private upload scanner contract below |
| `MALWARE_SCAN_TOKEN` | Secret bearer token for the scanner endpoint |
| `CRON_SECRET` | At least 32 characters; authorizes the daily Vercel retention cleanup job |

Never commit credentials or paste them into chat. Store private values as Vercel Secret environment variables.

### Email and first administrator

Email verification and password-reset delivery require all of:

- `EMAIL_API_URL` — HTTPS transactional-email API endpoint
- `EMAIL_API_KEY` — provider API key
- `EMAIL_FROM` — verified sender address
- `PUBLIC_APP_URL` — public HTTPS application origin

Without these settings, registration can still create an account but email verification reports as not configured, and password-reset requests cannot send mail.

The first administrator bootstrap requires a deliberately chosen `BOOTSTRAP_ADMIN_EMAIL` and a one-time `BOOTSTRAP_ADMIN_TOKEN` of at least 32 characters. Do not expose that token in frontend source, logs, or chat. Remove/rotate the bootstrap token after the administrator account has been provisioned.

## Health check and smoke tests

`GET /api/health` is an actual connectivity check, not just a check that variables exist. It verifies:

- `SESSION_SECRET` is at least 64 characters.
- MySQL is reachable by executing `SELECT 1`.
- The configured object-storage bucket is reachable using S3 `HeadBucket`.

It returns HTTP 200 only when all three checks pass; otherwise it returns HTTP 503 with the individual check results. Do not publish the site as backend-ready until this endpoint returns 200 in Preview.

After health is green, test registration, login, logout, password reset/email delivery, role-protected admin pages, library contribution and download, and booking/payment flows using test accounts and test data.

## Private teacher application uploads
- Teacher applicants may attach up to five PDF/JPG/PNG qualification or experience documents (5 MB each, 20 MB combined) and one MP4/WebM teaching introduction video (100 MB maximum).
- Browser uploads use short-lived, server-generated S3 PUT URLs. Objects are stored under a private quarantine prefix; the browser cannot choose the bucket or object key.
- The application API verifies object size and declared MIME with S3 HeadObject, then checks the file signature and submits the bytes to the malware scanner before setting scan status to clean.
- Configure `MALWARE_SCAN_URL` as an HTTPS endpoint and `MALWARE_SCAN_TOKEN` as a Vercel Secret. The scanner contract is an authenticated POST of the raw file bytes, with the file MIME in Content-Type; it must return JSON `{"status":"clean"}` or `{"status":"infected"}`. The service must support up to 100 MB and respond within 45 seconds (the Vercel function is capped at 60 seconds). It must not retain uploaded content after scanning.
- If scanner configuration or scanning fails, the attachment remains quarantined and the admin download route denies access. An administrator can retry scanning from the teacher application review panel after the scanner is configured.
- Configure the S3 bucket CORS policy to allow PUT from the exact Mihwar production origin and the active Vercel Preview origin(s), with Content-Type and (when server-side encryption is enabled) x-amz-server-side-encryption as allowed request headers. Do not enable public ACLs or public bucket access.
- Example S3 CORS rule (replace the Preview origin with the exact current Vercel URL):
```json
[
  {
    "AllowedOrigins": ["https://mihwar-edu.com", "https://www.mihwar-edu.com", "https://YOUR-PREVIEW-DEPLOYMENT.vercel.app"],
    "AllowedMethods": ["PUT", "GET", "HEAD"],
    "AllowedHeaders": ["content-type", "x-amz-server-side-encryption"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3000
  }
]
```

- `retentionExpiresAt` is set to 365 days after upload. A daily Vercel Cron job deletes expired private objects and marks their metadata as deleted. Configure `CRON_SECRET` (at least 32 characters); the job fails closed without it. The job processes up to 50 expired objects per run and retries remaining objects on the next daily run.

## File storage and upload limits

- Private files are stored in the configured S3-compatible bucket. Download links are short-lived signed URLs issued only after the application's authorization checks.
- Raw `/storage/*` and `/manus-storage/*` proxy routes intentionally return HTTP 410; they do not expose arbitrary bucket keys. Existing database records containing old raw-storage URLs need a reviewed migration to storage keys and signed-download routes before those records can be relied on.
- The library's browser upload is sent as Base64 JSON through the API. Its PDF limit is therefore capped at 3 MB to stay below Vercel's standard 4.5 MB request-body limit.
- Express request parsers are capped at 4.4 MB for JSON and 1 MB for URL-encoded bodies, so the application does not advertise or buffer 50 MB request bodies that Vercel cannot accept.
- The teacher application form now supports private document and video uploads through signed object-storage URLs. Keep the malware scanner configured and verify its health before accepting live applications; without it, uploads remain quarantined and inaccessible to reviewers.
- Teacher documents and introduction videos use the signed direct-to-object-storage flow described above. Other upload features must implement their own authenticated initiation, strict object-key/content-type/size validation, and server-side finalize step; increasing Express's JSON limit does not override Vercel's platform request-body limit.

## Database migrations

- Use an externally hosted MySQL service. Docker Compose hostnames such as `db:3306` are only valid inside the matching Docker network and are not Vercel database endpoints.
- Review the Drizzle migration journal and the current database migration history before applying changes.
- Back up the database and verify that the backup can be restored before any production migration.
- Apply migrations once from a trusted environment with the intended database URL; do not run migrations from each serverless invocation.
- The legacy teacher-document transfer script is restricted to restored local test/staging databases and test/staging buckets. It is not a production migration tool.

## Paymob

Checkout is implemented server-side, including regional endpoint validation, amount/currency checks, HMAC verification, idempotent payment-attempt handling, and webhook processing. It is not ready for real payments until all merchant values are supplied and tested:

- `PAYMOB_BASE_URL` and `PAYMOB_CHECKOUT_BASE_URL`
- `PAYMOB_SECRET_KEY`, `PAYMOB_PUBLIC_KEY`, and `PAYMOB_HMAC_SECRET`
- `PAYMOB_PAYMENT_METHODS` (one or more integration IDs)
- `PAYMOB_CURRENCY` (`EGP`, `AED`, or `SAR`, matching the regional base URL)
- `PAYMOB_NOTIFICATION_URL` and `PAYMOB_REDIRECTION_URL` (public HTTPS URLs)
- Optional `PAYMOB_EXPIRATION_SECONDS` (900–86400)

Use Paymob Sandbox credentials first. Verify successful, failed, pending, duplicate, and invalid-HMAC callbacks against test bookings. Do not accept real payments until reconciliation and refund handling have been verified.

## Safe rollout

1. Keep this branch on a Vercel Preview deployment.
2. Configure Preview-only MySQL, session, object-storage, and email settings.
3. Confirm `/api/health` returns 200 and run the smoke tests above.
4. Complete Paymob Sandbox testing and verify the legacy-file migration plan.
5. Back up production data before any production migration.
6. Merge and promote to Production only after explicit approval.
