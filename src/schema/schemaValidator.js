import { VALID_TYPES } from '../config/defaults.js';

export function coerceEnvValue(key, rawValue, rule) {
  const type = rule.type || 'string';
  if (!VALID_TYPES.has(type)) {
    throw new Error(`Unsupported schema type "${type}" for key ${key}`);
  }

  if (type === 'string') {
    const str = String(rawValue);
    if (rule.minLength !== undefined && str.length < rule.minLength) {
      return { ok: false, error: `${key} must be at least ${rule.minLength} characters.` };
    }
    if (rule.pattern) {
      const re = new RegExp(rule.pattern);
      if (!re.test(str)) {
        return { ok: false, error: `${key} does not match required pattern ${rule.pattern}.` };
      }
    }
    return { ok: true, value: str };
  }

  if (type === 'number' || type === 'integer') {
    if (String(rawValue).trim() === '') {
      return { ok: false, error: `${key} must be a valid ${type}.` };
    }
    const num = Number(rawValue);
    if (!Number.isFinite(num) || (type === 'integer' && !Number.isInteger(num))) {
      return { ok: false, error: `${key} must be a valid ${type}.` };
    }
    if (rule.min !== undefined && num < rule.min) {
      return { ok: false, error: `${key} must be >= ${rule.min}.` };
    }
    if (rule.max !== undefined && num > rule.max) {
      return { ok: false, error: `${key} must be <= ${rule.max}.` };
    }
    return { ok: true, value: num };
  }

  if (type === 'boolean') {
    const norm = String(rawValue).trim().toLowerCase();
    if (['true', '1', 'yes', 'on'].includes(norm)) return { ok: true, value: true };
    if (['false', '0', 'no', 'off'].includes(norm)) return { ok: true, value: false };
    return { ok: false, error: `${key} must be a boolean (true/false/1/0).` };
  }

  if (type === 'url') {
    try {
      const parsed = new URL(String(rawValue));
      return { ok: true, value: parsed.toString() };
    } catch {
      return { ok: false, error: `${key} must be a valid URL.` };
    }
  }

  const allowed = Array.isArray(rule.values) ? rule.values : [];
  if (!allowed.includes(String(rawValue))) {
    return { ok: false, error: `${key} must be one of: ${allowed.join(', ')}.` };
  }
  return { ok: true, value: String(rawValue) };
}

export function validateEnvAgainstSchema(envMap, schema = {}) {
  const errors = [];
  const config = {};

  for (const [key, rule] of Object.entries(schema)) {
    const hasValue = Object.hasOwn(envMap, key) && envMap[key] !== '';

    if (!hasValue) {
      if (Object.hasOwn(rule, 'default')) {
        config[key] = rule.default;
      } else if (rule.required) {
        errors.push(`Missing required environment variable: ${key}`);
      }
      continue;
    }

    const result = coerceEnvValue(key, envMap[key], rule);
    if (!result.ok) {
      errors.push(result.error);
    } else {
      config[key] = result.value;
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    config,
  };
}
