# OpenClaw Dashboard

[![Quality gates](https://github.com/altoslab447/openclaw-dashboard/actions/workflows/proof.yml/badge.svg)](https://github.com/altoslab447/openclaw-dashboard/actions/workflows/proof.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A local, read-only operations dashboard for OpenClaw workspaces. It turns task files, scheduled jobs, configuration, installed skills, and gateway logs into one operator view without writing back to the workspace.

> 繁體中文摘要：這是一個在本機執行的 OpenClaw 唯讀監控看板。它集中顯示任務、排程、設定、技能與 gateway 日誌，不會改寫工作區資料。

![OpenClaw Dashboard preview](public/preview.png)

## Why this exists

OpenClaw operators often need to inspect several files and logs just to answer three questions: what is running, what changed, and what needs attention. This dashboard keeps those signals in one browser view while leaving mutations to the normal OpenClaw workflow.

The project is useful for local operations checks, handoffs, and parser compatibility work. It is not a hosted control plane and does not execute agent actions.

## What it shows

| View | Local source | Purpose |
| --- | --- | --- |
| Task board | `workspace/KANBAN.md` | Active, backlog, and completed work |
| Agent context | `IDENTITY.md`, `SOUL.md`, `SESSION-STATE.md` | Available workspace metadata |
| Skills | `workspace/skills/*/SKILL.md` | Installed skill names and descriptions |
| Scheduled jobs | `cron/jobs.json` | Job state, schedule, and recent errors |
| Configuration | `openclaw.json` | Models, gateway, channels, and plugins |
| Memory and plans | `MEMORY.md`, `SOVEREIGN_PLAN.md`, `STABILITY.md` | Available operating context |
| Live logs | `logs/gateway.log` | Recent lines plus WebSocket updates |

Missing optional files render as empty states. OpenClaw installations with custom schemas may need parser updates; please include a redacted fixture when reporting a compatibility issue.

## Safety boundary

- The server reads local OpenClaw files and logs. It has no endpoints that write task, memory, schedule, configuration, or log files.
- `npm run proof` hashes a temporary fixture before and after API reads to check that the fixture was not changed.
- The server binds to `127.0.0.1` by default and rejects untrusted browser origins.
- There is no built-in authentication or TLS. Do not expose the server directly to a public or untrusted network. See [SECURITY.md](SECURITY.md) before changing the bind address.

## Quick start

Requirements:

- Node.js 20 or newer
- A local OpenClaw data directory at `~/.openclaw`, or an equivalent directory selected with `OPENCLAW_HOME`

```bash
git clone https://github.com/altoslab447/openclaw-dashboard.git
cd openclaw-dashboard
npm ci
npm run proof
npm run dev
```

Open <http://localhost:3457>. Development mode runs the API and WebSocket server on port `3456` and the Vite frontend on port `3457`.

To build and serve the production bundle locally:

```bash
npm start
# Open http://127.0.0.1:3456
```

## Configuration

| Variable | Default | Notes |
| --- | --- | --- |
| `OPENCLAW_HOME` | `~/.openclaw` | OpenClaw data directory |
| `PORT` | `3456` | API, WebSocket, and production UI port |
| `HOST` | `127.0.0.1` | Bind address; non-loopback hosts require explicit opt-in |
| `ALLOW_REMOTE` | unset | Must be `true` before a non-loopback bind is accepted |
| `CORS_ORIGINS` | unset | Comma-separated additional browser origins; loopback origins are allowed automatically |

Example with a custom local fixture:

```bash
OPENCLAW_HOME=/path/to/.openclaw PORT=3456 npm run dev
```

Remote use is intentionally not a one-variable switch. If an authenticated reverse proxy protects the service, set `HOST`, `ALLOW_REMOTE=true`, and the exact `CORS_ORIGINS`. The dashboard itself still provides no authentication.

## Verification

```bash
npm run typecheck  # TypeScript errors
npm run build      # TypeScript check and production bundle
npm run proof      # Runtime boundary proof and dependency audit
npm run check      # Full local gate
```

GitHub Actions runs `npm run build` and `npm run proof` on pushes to `main` and on pull requests. These scripts cover TypeScript, the production bundle, runtime boundaries, and a high-severity dependency audit. A passing bundle alone is not treated as proof of the read-only boundary.

## Architecture

The Express server parses local files into JSON endpoints. Chokidar watches relevant files and broadcasts refresh events through WebSocket. The React client fetches `/api/all` and renders the operator views. The full data flow and trust boundary are documented in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

There is no hosted demo because a real dashboard needs access to local OpenClaw data. The screenshot above is illustrative; the proof fixture is the reproducible functional example.

## Contributing

Bug reports, redacted compatibility fixtures, parser improvements, and focused UI fixes are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md), use the issue templates, and run `npm run check` before opening a pull request.

This is an early-stage project maintained in public. There is no published stability guarantee or release schedule yet; behavior on `main` is the current source of truth.

## License

[MIT](LICENSE) — Altos Lab and contributors.
