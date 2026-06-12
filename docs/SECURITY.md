# Security Practices

- Token scanner flags GitHub PATs, AWS Access Keys, Slack tokens, private key headers, and placeholders.
- Secret values are masked via redactSecret() before Markdown or CSV rendering.
