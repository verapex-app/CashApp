---
name: Next.js version security block
description: Replit's npm package firewall blocks some specific Next.js versions flagged as having critical CVEs.
---

When installing Next.js via `installLanguagePackages`, some exact patch versions (e.g. `next@14.2.5`) are blocked by the Socket Security Policy package firewall with a 403 error, even though the version is a normal npm release.

**Why:** the package firewall blocks versions with known critical CVEs to prevent inadvertently installing vulnerable dependencies.
**How to apply:** if a specific version install is blocked, check `npm view next versions --json` for the latest patched version in the same major/minor line (e.g. `14.2.35` instead of `14.2.5`) and install that instead.
