import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import path from 'node:path';
import { promisify } from 'node:util';
import { createEnvGuardServer } from '../src/server.js';

const execFileAsync = promisify(execFile);

describe('env-guard HTTP workbench and CLI', () => {
  it('serves API audit endpoint and static HTML UI', async () => {
    const server = createEnvGuardServer();
    await new Promise((resolve) => server.listen(0, resolve));
    const { port } = server.address();
    const baseUrl = `http://127.0.0.1:${port}`;

    try {
      const health = await fetch(`${baseUrl}/api/health`);
      assert.equal(health.status, 200);

      const audit = await fetch(`${baseUrl}/api/audit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          envContent: 'PORT=4300',
          schema: { PORT: { type: 'integer', required: true } },
        }),
      });
      assert.equal(audit.status, 200);
      const data = await audit.json();
      assert.equal(data.schemaValidation.valid, true);

      const page = await fetch(`${baseUrl}/`);
      assert.equal(page.status, 200);
      assert.match(await page.text(), /env-guard Workbench/);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('validates and diffs sample fixtures through the CLI binary', async () => {
    const cli = path.resolve('bin/env-guard.js');
    const checkOut = await execFileAsync(process.execPath, [
      cli,
      'check',
      '--env',
      'examples/sample.env',
      '--schema',
      'examples/env.schema.json',
      '--format',
      'markdown',
    ]);
    assert.match(checkOut.stdout, /Validation Report \(PASS\)/);

    const diffOut = await execFileAsync(process.execPath, [
      cli,
      'diff',
      '--env',
      'examples/sample.env',
      '--example',
      'examples/sample.env.example',
    ]);
    assert.match(diffOut.stdout, /"inSync": true/);

    const exampleOut = await execFileAsync(process.execPath, [
      cli,
      'init-example',
      '--env',
      'examples/sample.env',
      '--schema',
      'examples/env.schema.json',
    ]);
    assert.match(exampleOut.stdout, /PORT=4300/);
    assert.match(exampleOut.stdout, /ENABLE_METRICS=false/);
    assert.match(exampleOut.stdout, /NODE_ENV=production/);
  });
});
