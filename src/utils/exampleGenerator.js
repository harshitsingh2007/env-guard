import { SENSITIVE_KEY_RE } from '../config/defaults.js';

export function generateExampleEnv(envMap = {}, schema = {}) {
  const keys = [...new Set([...Object.keys(envMap), ...Object.keys(schema)])].sort();
  const lines = ['# Generated example environment variables'];

  for (const key of keys) {
    const rule = schema[key] || {};
    const isSecret = Boolean(rule.secret) || SENSITIVE_KEY_RE.test(key);
    let value = '';

    if (isSecret) {
      value = `replace-with-${key.toLowerCase().replace(/_/g, '-')}`;
    } else if (Object.hasOwn(rule, 'default')) {
      value = String(rule.default);
    } else if (Object.hasOwn(envMap, key)) {
      value = String(envMap[key]);
    }

    lines.push(`${key}=${value}`);
  }

  return `${lines.join('\n')}\n`;
}
