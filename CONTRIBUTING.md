# Contributing to env-guard

1. Run syntax and test verification before committing:
   ```bash
   npm run check
   npm test
   ```
2. Keep frontend DOM rendering XSS-safe using `textContent` and `createElement`.
3. Never commit plaintext `.env` secrets or synthetic production credentials in examples or tests.
