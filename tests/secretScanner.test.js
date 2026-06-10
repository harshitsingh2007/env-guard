import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { compareEnvExample, redactSecret, scanLeakedSecrets } from '../src/audit/secretScanner.js';

describe('secretScanner and example diff', () => {
  it('masks sensitive strings safely without exposing plaintext middle characters', () => {
    assert.equal(redactSecret('abc'), '****');
    const masked = redactSecret('ghp_1234567890abcdefghij');
    assert.equal(masked.startsWith('gh'), true);
    assert.equal(masked.endsWith('ij'), true);
    assert.equal(masked.includes('123456'), false);
  });

  it('flags known token prefixes and placeholder credential values', () => {
    const fakeGh = `${'ghp_'}${'a1b2c3d4e5f6g7h8i9j0k1'}`;
    const findings = scanLeakedSecrets({
      GITHUB_PAT: fakeGh,
      JWT_SECRET: 'changeme',
      PUBLIC_APP: 'env-guard',
    });
    assert.equal(findings.length, 2);
    assert.equal(findings[0].severity, 'high');
    assert.equal(findings[1].severity, 'medium');
  });

  it('detects drift between .env and .env.example keys', () => {
    const diff = compareEnvExample({ PORT: '4300', EXTRA_KEY: '1' }, { PORT: '4300', DB_URL: '' });
    assert.equal(diff.inSync, false);
    assert.deepEqual(diff.missingInEnv, ['DB_URL']);
    assert.deepEqual(diff.undocumentedInExample, ['EXTRA_KEY']);
  });
});
