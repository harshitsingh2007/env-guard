import { SENSITIVE_KEY_RE } from '../config/defaults.js';
import { redactSecret } from '../audit/secretScanner.js';

function csvCell(val) {
  const s = String(val ?? '');
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function formatValidationMarkdown(report, schema = {}) {
  const lines = [
    `# env-guard Validation Report (${report.valid ? 'PASS' : 'FAIL'})`,
    '',
  ];

  if (report.errors.length > 0) {
    lines.push('## Errors');
    for (const err of report.errors) lines.push(`- ${err}`);
    lines.push('');
  }

  lines.push('| Variable | Value (Safe) | Type |');
  lines.push('| :--- | :--- | :--- |');
  for (const [key, val] of Object.entries(report.config)) {
    const rule = schema[key] || {};
    const safeVal = rule.secret || SENSITIVE_KEY_RE.test(key) ? redactSecret(val) : String(val);
    lines.push(`| ${key} | ${safeVal} | ${rule.type || 'string'} |`);
  }

  return `${lines.join('\n')}\n`;
}

export function formatAuditCsv(findings) {
  const rows = ['Key,Severity,Reason,Preview'];
  for (const f of findings) {
    rows.push([f.key, f.severity, f.reason, f.preview].map(csvCell).join(','));
  }
  return `${rows.join('\n')}\n`;
}
