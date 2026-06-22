# env-guard HTTP API

- `GET /api/health` — Returns service readiness JSON (`{ "status": "ok" }`).
- `POST /api/audit` — Audits raw `envContent` against optional `exampleContent` and `schema`.
