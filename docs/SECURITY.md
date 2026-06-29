# Security Practices

- Token scanner inspects values for GitHub PATs, AWS Access Keys, Slack tokens, private key headers, and placeholder strings (`changeme`, `placeholder`, `example`).
- Secret values are masked via `redactSecret()` before appearing in Markdown or CSV exports.
- The local web workbench performs audits in-memory on localhost without persisting user `.env` inputs to disk.

- Use \maskLogLine()\ before printing unstructured application logs to shared CI streams.
