# env-guard

Zero-dependency .env schema validator, secret leak scanner, and .env.example drift checker built in modern ESM Node.js.

## Features

- **Strict .env Parser**: Handles export prefixes, quoted multiline values, inline # comments, and duplicate warnings.
- **Typed Schema Validation**: Validates string, integer, number, boolean, url, and enum fields with defaults.
