import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateEnvAgainstSchema } from '../src/schema/schemaValidator.js';

describe('schemaValidator', () => {
  const schema = {
    PORT: { type: 'integer', required: true, min: 1, max: 65535 },
    ENABLE_CACHE: { type: 'boolean', default: false },
    API_URL: { type: 'url', required: true },
    MODE: { type: 'enum', values: ['dev', 'prod'], default: 'dev' },
  };

  it('coerces types cleanly and fills optional defaults', () => {
    const result = validateEnvAgainstSchema(
      { PORT: '8080', ENABLE_CACHE: 'yes', API_URL: 'https://service.local' },
      schema,
    );
    assert.equal(result.valid, true);
    assert.deepEqual(result.config, {
      PORT: 8080,
      ENABLE_CACHE: true,
      API_URL: 'https://service.local/',
      MODE: 'dev',
    });
  });

  it('reports missing required keys, invalid numbers, and bad enum values', () => {
    const result = validateEnvAgainstSchema({ PORT: '70000', MODE: 'staging' }, schema);
    assert.equal(result.valid, false);
    assert.equal(result.errors.length, 3);
  });
});
