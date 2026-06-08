# env-guard Schema Specification

Supported field type values:
- string: validates optional minLength and regex pattern.
- number / integer: coerces numerics with optional min/max.
- boolean: accepts true/false, 1/0, yes/no, on/off.
- url: validates URL syntax via WHATWG URL.
