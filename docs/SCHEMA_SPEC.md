# env-guard Schema Specification

Supported field `type` values:
- `string`: validates optional `minLength` and regex `pattern`.
- `number` / `integer`: coerces finite numerics and enforces optional `min` and `max`.
- `boolean`: accepts `true/false`, `1/0`, `yes/no`, `on/off`.
- `url`: validates URL syntax via standard WHATWG `URL`.
- `enum`: requires values present in `values: string[]`.

Set `"required": true` or supply `"default"` fallback values, and mark `"secret": true` to mask output values in Markdown reports.

Schema rules accept plain JSON files verified during CI checks.
