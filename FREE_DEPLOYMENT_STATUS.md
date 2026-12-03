# MIHWAR free-deployment

This branch adds a reproducible validation workflow without changing the production application.

The workflow reads the package manager version declared by the project, installs with the existing lockfile, runs the existing build and test scripts, and then builds the existing Docker image.

The branch does not change the production domain, DNS, MX, SPF, DKIM, DMARC, or the current website. It does not add credentials or activate payment services.

The MySQL and MinIO services remain unchanged until the locked baseline build and tests pass. This avoids performing an unverified database or storage migration.
