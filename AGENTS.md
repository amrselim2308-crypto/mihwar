# AGENTS.md

## Repository Purpose

MIHWAR is a React 19, Express, tRPC, and MySQL educational platform. Preserve existing features and extend the current architecture rather than replacing the application.

## Engineering Rules

- Use server-side authorization for every protected resource.
- Never trust frontend prices, roles, file types, AI completion, or payment callbacks.
- Keep financial values as integer minor units.
- Add migrations without deleting production data.
- Never commit secrets or execute production migrations in an automated implementation step.
- Add or update focused tests for behavior changes.
- Preserve Arabic RTL and English LTR support.
- Mark external integrations as unavailable until a real test has passed.
- Never present sample marketplace, course, or payment data as a live commercial offer.
