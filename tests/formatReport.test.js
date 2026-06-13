import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { formatAuditCsv, formatValidationMarkdown } from '../src/utils/formatReport.js';

describe('formatReport', () => {
  it('masks secret fields in Markdown validation reports', () => {
    const md = formatValidationMarkdown(
      { valid: true, errors: [], config: { PORT: 4300, API_SECRET: 'supersecret123' } },
      { PORT: { type: 'integer' }, API_SECRET: { type: 'string', secret: true } },
    );
    assert.match(md, /# env-guard Validation Report \(PASS\)/);
    assert.equal(md.includes('supersecret123'), false);
    assert.match(md, /\| API_SECRET \| su\*\*\*\*\*\*\*\*\*\*23 \| string \|/);
  });

  it('formats CSV finding rows safely', () => {
    const csv = formatAuditCsv([{ key: 'AWS_KEY', severity: 'high', reason: 'Pattern, AWS', preview: 'AK**XY' }]);
    assert.match(csv, /AWS_KEY,high,"Pattern, AWS",AK\*\*XY/);
  });
});
