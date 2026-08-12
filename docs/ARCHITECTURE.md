# Architecture and trust boundary

## Data flow

1. `server.js` resolves `OPENCLAW_HOME` and the configured workspace path.
2. `parsers.cjs` reads known OpenClaw files and converts available fields into JSON-safe view models.
3. Express exposes read-only endpoints under `/api/*` and serves the built React application.
4. Chokidar watches selected files and the gateway log. Changes are broadcast to connected browsers through WebSocket.
5. `src/app/contexts/DataContext.tsx` fetches the aggregate API, receives change events, and supplies the dashboard components.

```text
OpenClaw files and logs
        |
        | synchronous reads / file watches
        v
parsers.cjs -> Express JSON API -> React operator views
                    |
                    +-----------> WebSocket change and log events
```

## Trust boundary

The process can read the OpenClaw directory selected by `OPENCLAW_HOME`. API clients can therefore see data derived from that directory. The application has no user accounts, authorization model, or TLS termination.

Controls in the repository:

- The default bind address is `127.0.0.1`.
- A non-loopback bind is rejected unless `ALLOW_REMOTE=true` is set.
- Browser CORS and WebSocket origins are limited to loopback origins plus exact values in `CORS_ORIGINS`.
- The API has no mutation routes.
- The proof script hashes a temporary fixture before and after reads and checks the origin response boundary.

These controls reduce accidental exposure; they do not turn the dashboard into a multi-user or internet-facing service. An intentional remote deployment needs an external authenticated reverse proxy and its own security review.

## API surface

| Endpoint | Data |
| --- | --- |
| `/api/all` | Aggregate dashboard response |
| `/api/agent` | Identity and session metadata |
| `/api/kanban` | Parsed task board |
| `/api/skills` | Installed skill metadata |
| `/api/cron` | Scheduled jobs and state |
| `/api/memory` | Available memory and plan sections |
| `/api/config` | Selected OpenClaw configuration fields |
| `/api/stability` | Stability document sections |
| `/api/logs?count=N` | Up to 500 recent gateway log lines |

## Compatibility approach

Optional files are allowed to be absent. Parsers return empty objects, arrays, or sections instead of failing the whole dashboard. When OpenClaw changes a file schema, compatibility work should add a minimal redacted fixture and an assertion to `scripts/proof-openclaw-dashboard.cjs` before changing the parser.

## Verification boundary

`npm run build` checks the React/TypeScript surface and production bundling. `npm run proof` exercises the server against a temporary fixture and runs a high-severity dependency audit. The runtime proof covers the aggregate API, representative parsers, the read-only hash, and trusted versus untrusted CORS and WebSocket origins. It does not currently provide browser visual-regression coverage or a compatibility matrix across released OpenClaw versions.
