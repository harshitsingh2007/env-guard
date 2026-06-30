# env-guard

Zero-dependency `.env` schema validator, secret leak scanner, and `.env.example` drift checker built in modern ESM Node.js.

## Features

- **Strict `.env` Parser**: Handles `export` prefixes, quoted multiline values, inline `#` comments, and duplicate key warnings.
- **Typed Schema Validation**: Validates `string`, `integer`, `number`, `boolean`, `url`, and `enum` definitions with defaults and secret masking.
- **Secret Leak & Drift Detection**: Flags leaked token patterns or placeholder secrets and compares keys against `.env.example`.
- **CLI & Local Workbench**: Run automated checks in CI via `env-guard check/diff/scan` or inspect configs on `http://localhost:4300`.

## Scripts

```bash
npm run check   # Verify JS syntax
npm test        # Run all unit, HTTP API, and CLI tests
npm start       # Launch local audit workbench on port 4300
```

See [Schema Spec](docs/SCHEMA_SPEC.md), [CLI Guide](docs/CLI.md), and [Security Notes](docs/SECURITY.md).
