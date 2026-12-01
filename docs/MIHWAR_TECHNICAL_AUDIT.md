# MIHWAR Technical Audit

**Audit date:** 2026-12-01
**Branch:** `feature/mihwar-master-development`

## Architecture

- Frontend: React 19, TypeScript, Vite, Wouter, TanStack Query, Tailwind CSS.
- Backend: Express and tRPC.
- Database: MySQL through Drizzle ORM.
- Authentication: standalone account/session flow plus existing login integration hooks.
- Storage: private storage proxy and signed URL support; legacy teacher document BLOB migration is prepared but not executed.
- Payments: Paymob Unified Checkout architecture with HMAC verification and financial ledger/domain types.
- AI: server-side OpenAI-compatible integration.
- PWA: manifest, install hooks, and basic service worker.
- Deployment: Docker Compose, Caddy-oriented deployment configuration, CI workflow.

## Route Inventory

The application router currently registers:

- `/`
- `/login`
- `/reset-password`
- `/verify-email`
- `/contact`
- `/privacy`
- `/privacy-policy`
- `/terms`
- `/teachers`
- `/teachers/:id`
- `/parent`
- `/teacher/apply`
- `/teacher`
- `/admin`
- `/study`
- `/library`
- `/books-suite`
- `/books-suite/agriculture`
- `/thanawiya`
- `/marketplace`
- `/engineering-hub`
- `/academy`
- `/academy/b2b`
- `/academy/careers`
- `/academy/methodology`

Unknown routes fall through to `/404`.

## What Works

- TypeScript check and production build pass.
- 64 Vitest tests pass.
- Migration 0009–0011 upgrade test passes on isolated MySQL 8.4.
- Protected private storage and CSRF/origin protections have unit coverage.
- RBAC, audit logging, TOTP, email configuration, and Paymob domain tests exist.
- Live development server responds on port 3000.
- Desktop and mobile screenshots confirm the existing landing page renders.
- PWA manifest, service worker, and install hooks exist.

## Partially Implemented

- Landing and internal pages share a dark visual direction but still contain legacy light or mixed components.
- The suite pages use separate CSS and component behavior.
- Teacher application document uploads are intentionally disabled pending malware and retention verification.
- Library content and marketplace catalogues need real availability and rights metadata.
- AI tools have server integrations and a UI, but model availability and credits require external configuration.
- Paymob is implemented with server-side intention and HMAC verification; live Sandbox verification and credentials remain external.
- PWA icons require PNG 192/512 and maskable variants in addition to an SVG.
- Service-worker caching is limited and should use route/API-safe versioning.

## Missing or Blocked

- Live Caddy/HTTPS verification.
- Live email delivery.
- Live Paymob Sandbox and production verification.
- Live MinIO/S3 attachment migration.
- Real DXF parser and destructive-operation implementation.
- Complete 60-course and seven-book source management.
- Real subscription provider/entitlement workflow.
- Native Android build, signed certificate, and Digital Asset Links verification.
- Full end-to-end account and role testing with real restored database data.

## Security Findings

The migration test and independent security review found no reviewed high-confidence vulnerability in the current worktree. Remaining external conditions include:

- Production secrets must remain outside source control.
- Paymob callbacks require real credentials and HMAC verification.
- Private attachment delivery must remain signed and authorized.
- File uploads remain disabled until malware and retention controls are verified.

## Recommended Refactor Direction

Reuse existing routes and components. Add a centralized MIHWAR design-token and component layer. Migrate suite pages from their separate CSS incrementally. Preserve the existing server and data model; add missing features through focused routers and migrations.
