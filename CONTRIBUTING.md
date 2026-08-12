# Contributing

Thanks for helping improve OpenClaw Dashboard. The most useful contributions make a local operator workflow easier to inspect without weakening the read-only or local-network boundary.

## Before opening a change

- Search existing issues and pull requests.
- For parser compatibility, describe the OpenClaw file shape and attach only a minimal redacted fixture.
- For a larger feature, open a proposal first so scope and trust implications can be discussed before implementation.
- Do not include credentials, tokens, wallet details, personal workspace notes, or unredacted gateway logs.

## Local setup

```bash
git clone https://github.com/altoslab447/openclaw-dashboard.git
cd openclaw-dashboard
npm ci
npm run check
```

`npm run proof` creates its own temporary OpenClaw directory, so it does not need your real workspace. `npm run dev` does require a local OpenClaw directory; use `OPENCLAW_HOME` to select a safe fixture when developing parsers.

## Pull request checklist

- Keep the change focused on one problem.
- Explain the user-visible behavior and the read-only or network-security impact.
- Add or update proof coverage when data parsing, API behavior, file watching, or origin handling changes.
- Run `npm run check`; it includes the high-severity dependency audit.
- Update README or architecture documentation when public behavior changes.
- Include screenshots for visible UI changes, with sensitive data removed.

## Review expectations

The maintainer reviews for correctness, scope, privacy, security boundaries, and a reproducible result. A build that compiles but lacks behavior evidence may be sent back for a proof case. There is currently no guaranteed review or release timeline.
