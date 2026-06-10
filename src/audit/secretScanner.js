import { SENSITIVE_KEY_RE } from '../config/defaults.js';

const TOKEN_PATTERNS = [
  { name: 'GitHub PAT', regex: /\bgh[ps]_[A-Za-z0-9]{20,}\b/g },
  { name: 'AWS Access Key', regex: /\bAKIA[0-9A-Z]{16}\b/g },
  { name: 'Private Key Block', regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----/g },
  { name: 'Slack Token', regex: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g },
];

export function redactSecret(value) {
  const str = String(value ?? '');
  if (str.length <= 4) return '****';
  return `${str.slice(0, 2)}${'*'.repeat(Math.min(10, str.length - 4))}${str.slice(-2)}`;
}

export function scanLeakedSecrets(envMap) {
  const findings = [];

  for (const [key, rawVal] of Object.entries(envMap)) {
    const val = String(rawVal ?? '');
    if (!val) continue;

    for (const pat of TOKEN_PATTERNS) {
      if (pat.regex.test(val)) {
        pat.regex.lastIndex = 0;
        findings.push({
          key,
          severity: 'high',
          reason: `Matched ${pat.name} pattern`,
          preview: redactSecret(val),
        });
      }
    }

    if (SENSITIVE_KEY_RE.test(key) && /^(changeme|placeholder|example|todo|your[_-])/i.test(val)) {
      findings.push({
        key,
        severity: 'medium',
        reason: 'Placeholder credential value should be replaced before runtime.',
        preview: redactSecret(val),
      });
    }
  }

  return findings;
}

export function compareEnvExample(envMap, exampleMap) {
  const envKeys = new Set(Object.keys(envMap));
  const exampleKeys = new Set(Object.keys(exampleMap));

  const missingInEnv = [...exampleKeys].filter((k) => !envKeys.has(k)).sort();
  const undocumentedInExample = [...envKeys].filter((k) => !exampleKeys.has(k)).sort();
  const matchedCount = [...envKeys].filter((k) => exampleKeys.has(k)).length;

  return {
    inSync: missingInEnv.length === 0 && undocumentedInExample.length === 0,
    matchedCount,
    missingInEnv,
    undocumentedInExample,
  };
}
