# Mihwar on Vercel

## Runtime layout

- Vercel serves the generated `public/` directory through its static CDN.
- The root `server.ts` exports the Express application. Vercel runs it as a Node.js Function for dynamic requests.
- `scripts/prepare-vercel-assets.mjs` copies the Vite output into `public/`, moves the SPA HTML shell into `public/vercel-runtime/index.html`, and preserves the existing Mihwar command-hub homepage as `public/vercel-runtime/home.html`.
- `vercel.json` includes those two HTML files in the function bundle and no longer rewrites every URL to the static index. Express now handles API routes and client-side route fallback.

## Required Vercel environment variables

Set these in Vercel Project → Settings → Environment Variables. Use Preview first, then Production after validation.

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
| `MIHWAR_DOMAIN` | Canonical domain, for example `mihwar-edu.com` |

Optional settings include `MIHWAR_TRUSTED_ORIGINS`, Google Maps browser/server keys, AI provider settings, and Paymob merchant settings. Keep all private credentials in Vercel environment variables; never commit them or paste them into chat.

## Database migrations

Do not run Drizzle migrations from every serverless function invocation. Provision the external MySQL database, then run `pnpm db:migrate` once from a trusted environment with the production `DATABASE_URL`. Back up any existing live database before applying migrations.

## Important Vercel constraints

- Vercel Functions are not a persistent Docker host. MySQL and MinIO from `docker-compose.yml` do not run inside the Vercel deployment; use external managed MySQL and S3-compatible storage.
- The current teacher-document upload flow sends file content through the Express API. Vercel's standard request body limit is 4.5 MB. Larger uploads need a direct-to-object-storage upload flow or an eligible larger-body configuration; do not assume the existing 50 MB Express parser overrides Vercel's platform limit.
- The `/api/health` endpoint reports whether the main environment settings are present. A healthy configuration check does not prove that the external database or object store can be reached; verify those with a deployment smoke test before launch.
- Paymob checkout remains unavailable until merchant credentials and public HTTPS callback URLs are configured and Sandbox-tested.

## Safe rollout

1. Deploy this branch to a Vercel Preview deployment.
2. Configure Preview environment variables and an external test database/storage bucket.
3. Confirm `/api/health`, sign-in, database-backed pages, and storage operations.
4. Apply production migrations only after a database backup.
5. Promote the tested build to Production only after explicit approval.
