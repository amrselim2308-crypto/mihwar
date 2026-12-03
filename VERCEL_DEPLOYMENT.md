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
| `S3_PUBLIC_ENDPOINT` | Endpoint used to create signed download URLs |
| `S3_ACCESS_KEY_ID` | S3-compatible access key |
| `S3_SECRET_ACCESS_KEY` | S3-compatible secret key |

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

## File storage and upload limits

- Private files are stored in the configured S3-compatible bucket. Download links are short-lived signed URLs issued only after the application's authorization checks.
- Raw `/storage/*` and `/manus-storage/*` proxy routes intentionally return HTTP 410; they do not expose arbitrary bucket keys. Existing database records containing old raw-storage URLs need a reviewed migration to storage keys and signed-download routes before those records can be relied on.
- The library's browser upload is sent as Base64 JSON through the API. Its PDF limit is therefore capped at 3 MB to stay below Vercel's standard 4.5 MB request-body limit.
- Express request parsers are capped at 4.4 MB for JSON and 1 MB for URL-encoded bodies, so the application does not advertise or buffer 50 MB request bodies that Vercel cannot accept.
- Teacher application document uploads are intentionally paused in the UI until malware screening, private review, retention, and verified deletion controls are ready. Do not re-enable them by simply removing the UI warning.
- Larger uploads need a separately implemented and tested direct-to-object-storage signed-upload flow with authenticated initiation, strict object-key/content-type/size validation, and a server-side finalize step. Increasing Express's JSON limit does not override Vercel's platform request-body limit.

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
