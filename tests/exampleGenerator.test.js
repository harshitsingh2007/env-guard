import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { generateExampleEnv } from '../src/utils/exampleGenerator.js';

describe('exampleGenerator', () => {
  it('replaces sensitive keys with safe placeholders and preserves non-secret defaults', () => {
    const output = generateExampleEnv(
      { PORT: '4300', JWT_SECRET: 'real-secret-value', API_TOKEN: 'abc' },
      { NODE_ENV: { type: 'enum', default: 'development' }, CUSTOM_FLAG: { type: 'string', secret: true } },
    );

    assert.equal(output.includes('real-secret-value'), false);
    assert.match(output, /JWT_SECRET=replace-with-jwt-secret/);
    assert.match(output, /API_TOKEN=replace-with-api-token/);
    assert.match(output, /CUSTOM_FLAG=replace-with-custom-flag/);
    assert.match(output, /NODE_ENV=development/);
    assert.match(output, /PORT=4300/);
  });
});
