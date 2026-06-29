# env-guard Architecture

1. `src/config/`: Port defaults, supported types, and sensitive key regex rules.
2. `src/parser/`: Pure line-by-line `.env` lexer with comment and escape handling.
3. `src/schema/`: Strongly typed validation and coercion across primitives and enums.
4. `src/audit/`: Token leak detector and `.env.example` diff analyzer.
5. `src/utils/` & `src/services/`: Report formatters, log maskers, and file audit orchestrator.
6. `src/server.js`, `web/`, and `bin/`: Local HTTP workbench UI and CLI runner.

7. tests/: Node native test suites covering parser, schema, scanner, server, and CLI.
