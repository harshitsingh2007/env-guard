# env-guard HTTP API

- `GET /api/health` â€” Returns service readiness JSON (`{ "status": "ok" }`).
- `POST /api/audit` â€” Audits raw `envContent` against optional `exampleContent` and `schema`.

Validation errors on malformed payloads return HTTP 400 with { "error": string }.
