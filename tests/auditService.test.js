import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { auditFiles, auditRawInputs } from '../src/services/auditService.js';

describe('auditService', () => {
  it('audits sample files cleanly without errors or leaked tokens', async () => {
    const result = await auditFiles({
      envPath: path.resolve('examples/sample.env'),
      examplePath: path.resolve('examples/sample.env.example'),
      schemaPath: path.resolve('examples/env.schema.json'),
    });
    assert.equal(result.keyCount, 4);
    assert.equal(result.secrets.length, 0);
    assert.equal(result.schemaValidation.valid, true);
    assert.equal(result.exampleDiff.inSync, true);
  });

  it('handles inline raw env auditing cleanly', () => {
    const res = auditRawInputs({ envContent: 'PORT=3000', exampleContent: 'PORT=3000\nHOST=localhost' });
    assert.deepEqual(res.exampleDiff.missingInEnv, ['HOST']);
  });
});
