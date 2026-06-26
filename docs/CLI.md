# env-guard CLI Reference

- `env-guard check --env .env [--schema env.schema.json] [--format json|markdown]`
- `env-guard diff --env .env --example .env.example`
- `env-guard scan --env .env [--format json|csv]`
- `env-guard --help`

Exit code is non-zero when schema checks fail, .env.example drifts, or high-severity leaks are found.
