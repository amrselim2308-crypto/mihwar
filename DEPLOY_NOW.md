# Mihwar — deployment handoff for mihwar-edu.com

This package is configured for the domain `mihwar-edu.com`. It deploys the full React/Express application, MySQL, private MinIO object storage, and Caddy-managed HTTPS using Docker Compose on a Linux VPS.

## What you need before running it

- A Linux VPS (Ubuntu 22.04/24.04 recommended) with at least 2 vCPU, 4 GB RAM, and 40 GB SSD for an initial launch. Increase capacity and add off-server backups as usage grows.
- A public static IPv4 address.
- DNS control for `mihwar-edu.com`.
- Docker Engine and the Docker Compose v2 plugin.
- An email address for the first administrator.

The domain alone is not hosting. The application cannot be made public until a VPS is provisioned and DNS points to its public IP.

## DNS records

Create these records at the domain's DNS provider:

| Type | Name | Value |
|---|---|---|
| A | `@` | VPS public IPv4 address |
| A | `storage` | Same VPS public IPv4 address |

Do not proxy these records through a CDN during initial certificate issuance unless its proxy mode is explicitly configured to support Caddy ACME and the MinIO API. Remove conflicting AAAA records if the VPS does not have working IPv6.

Allow inbound TCP 80 and 443. UDP 443 is recommended for HTTP/3. Do not expose ports 3000, 3306, 9000, or 9001 publicly.

## Deploy

Upload and extract this project on the VPS, then run from its root directory:

```bash
bash scripts/bootstrap.sh
```

The bootstrap defaults the main domain to `mihwar-edu.com`, uses `storage.mihwar-edu.com` as the object-storage hostname, and asks for the first administrator email. It generates unique database, MinIO, session, and one-time admin-bootstrap secrets and writes a mode-600 `.env` file. Save the one-time administrator token securely; it is printed once.

Then run:

```bash
bash scripts/deploy.sh
```

The deploy script checks required environment values, checks that both DNS names resolve, validates the Compose configuration, builds the production image, starts the stack, applies Drizzle migrations through the app startup command, and waits for the app health endpoint. Caddy requests and renews HTTPS certificates automatically.

After startup, visit `https://mihwar-edu.com`, register using the email entered during bootstrap, and supply the one-time admin token in the administrator setup field. Matching the email alone does not grant administrator privileges.

Verify public endpoints:

```bash
bash scripts/verify-deployment.sh
```

## Operations

```bash
docker compose ps
docker compose logs -f app
docker compose logs -f proxy
docker compose restart app
```

Back up the MySQL database and MinIO data volumes to encrypted off-server storage before upgrades. Do not treat a VPS-local volume as a backup. Keep `.env` in a secure password manager/secret store; never commit or email it.

## Launch gates — do not represent these as complete

- The ZIP has no production database export or legacy object-storage export. Existing users, bookings, and files are not migrated. Existing OAuth users need an approved account-linking/password setup process.
- The homepage hero still references an old managed-storage object; migrate that asset or replace the reference before launch.
- Paymob source integration exists, but no merchant credentials or Sandbox transaction/callback test is included. Keep checkout disabled until the merchant's Sandbox end-to-end flow has been verified and regional currency/integration IDs match. The current deployment supports one currency per instance.
- Email verification, password reset, production email delivery, live classroom/video, teacher payouts, refunds/chargebacks, and distributed rate limiting/audit hardening remain incomplete.
- Optional legacy scheduled-task, notification, voice, image-generation, and generic data-service helpers are not fully independent of the former provider contract.
- No real customer data or payment flow should be used until the relevant gates above are closed.

## Validation scope

The handoff validation performed before delivery includes shell syntax checks, Node syntax checks, static Docker/Compose configuration review, migration metadata consistency checks, and archive hygiene checks. A production Docker image build, full dependency-backed test suite, database migration against a live MySQL instance, public DNS/TLS checks, and Paymob Sandbox tests require the target VPS and provider credentials and must be run there.
