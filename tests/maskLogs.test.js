import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { maskLogLine } from '../src/utils/maskLogs.js';

describe('maskLogs', () => {
  it('redacts inline token substrings inside plain log lines', () => {
    const fakeToken = `${'ghp_'}${'z9y8x7w6v5u4t3s2r1q0'}`;
    const masked = maskLogLine(`Auth failed using ${fakeToken} on staging`);
    assert.equal(masked.includes(fakeToken), false);
    assert.match(masked, /gh\*+q0/);
  });
});
