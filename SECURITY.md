# Security policy

OpenClaw Dashboard reads operational files that may contain sensitive workspace context. Its main security boundary is local access: the service is read-only, binds to `127.0.0.1` by default, and has no built-in authentication or TLS.

## Supported code

The latest commit on `main` is the supported development version. The project does not currently publish versioned security releases.

## Deployment boundary

- Do not expose the server directly to the public internet or an untrusted LAN.
- A non-loopback bind requires `ALLOW_REMOTE=true` as an explicit acknowledgement. This flag does not add authentication.
- Put an authenticated, TLS-terminating reverse proxy in front of any intentional remote deployment and configure exact `CORS_ORIGINS`.
- Treat API responses and WebSocket messages as sensitive because they can contain task, configuration, memory, and log data.
- Redact secrets and personal data before sharing logs, fixtures, screenshots, or issue details.

## Reporting a vulnerability

Use GitHub's private vulnerability reporting for this repository when available. If the private report option is unavailable, open a minimal issue asking the maintainer for a private reporting channel; do not include exploit details or sensitive data in the public issue.

Please include the affected commit, impact, reproduction conditions, and whether the issue requires non-loopback access. Do not test against systems or data you do not own or have permission to assess.
