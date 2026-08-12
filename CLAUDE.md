# Repository guidance

These instructions apply to automated contributors working in this repository.

- Preserve the read-only product boundary. Do not add write endpoints or mutate OpenClaw workspace files without an explicit product decision and dedicated tests.
- Treat local workspace content and logs as sensitive. Never add real user data, credentials, wallet addresses, or unredacted logs to fixtures, screenshots, issues, or commits.
- Keep the server loopback-only by default. A networking change must document the threat boundary and include proof for the intended origin behavior.
- Keep parser changes compatible with missing optional files and add a redacted fixture for new schema variants.
- Before claiming a change is ready, run `npm run check`; it includes the high-severity dependency audit.
- Keep README and `docs/ARCHITECTURE.md` claims aligned with executable behavior.
