import { redactSecret } from '../audit/secretScanner.js';

const INLINE_SECRET_RE = /\b(gh[ps]_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,})\b/g;

export function maskLogLine(line) {
  return String(line ?? '').replace(INLINE_SECRET_RE, (match) => redactSecret(match));
}
