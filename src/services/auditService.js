import fs from 'node:fs/promises';
import { compareEnvExample, scanLeakedSecrets } from '../audit/secretScanner.js';
import { parseEnvContent } from '../parser/dotenvParser.js';
import { validateEnvAgainstSchema } from '../schema/schemaValidator.js';

export function auditRawInputs({ envContent = '', exampleContent = null, schema = null }) {
  const parsedEnv = parseEnvContent(envContent);
  const secrets = scanLeakedSecrets(parsedEnv.values);

  let schemaResult = null;
  if (schema && typeof schema === 'object') {
    schemaResult = validateEnvAgainstSchema(parsedEnv.values, schema);
  }

  let diffResult = null;
  if (typeof exampleContent === 'string') {
    const parsedExample = parseEnvContent(exampleContent);
    diffResult = compareEnvExample(parsedEnv.values, parsedExample.values);
  }

  return {
    warnings: parsedEnv.warnings,
    keyCount: Object.keys(parsedEnv.values).length,
    secrets,
    schemaValidation: schemaResult,
    exampleDiff: diffResult,
  };
}

export async function auditFiles({ envPath, examplePath = null, schemaPath = null }) {
  const envContent = await fs.readFile(envPath, 'utf8');
  const exampleContent = examplePath ? await fs.readFile(examplePath, 'utf8') : null;
  const schema = schemaPath ? JSON.parse(await fs.readFile(schemaPath, 'utf8')) : null;
  return auditRawInputs({ envContent, exampleContent, schema });
}
