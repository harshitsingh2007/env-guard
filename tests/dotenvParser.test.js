import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { parseEnvContent, stripInlineComment, unquoteValue } from '../src/parser/dotenvParser.js';

describe('dotenvParser', () => {
  it('strips inline comments outside quotes and decodes escaped strings', () => {
    assert.equal(stripInlineComment('foo # trailing note'), 'foo');
    assert.equal(stripInlineComment('"foo # keep inside" # trailing'), '"foo # keep inside"');
    assert.equal(unquoteValue('"line1\\nline2"'), 'line1\nline2');
    assert.equal(unquoteValue("'raw\\\\n'"), 'raw\\\\n');
  });

  it('parses export prefixes, warns on malformed lines and duplicates', () => {
    const parsed = parseEnvContent(`
      # comment line
      export PORT=4300
      INVALID_LINE
      API_URL="https://example.com"
      PORT=5000
    `);
    assert.deepEqual(parsed.values, { PORT: '5000', API_URL: 'https://example.com' });
    assert.equal(parsed.warnings.length, 2);
  });
});
