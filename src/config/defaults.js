export const DEFAULT_PORT = Number.parseInt(process.env.PORT || '4300', 10) || 4300;

export const VALID_TYPES = new Set(['string', 'number', 'integer', 'boolean', 'url', 'enum']);

export const SENSITIVE_KEY_RE = /(SECRET|TOKEN|PASSWORD|PASS|PRIVATE_KEY|API_KEY|AUTH|SIGNING)/i;
