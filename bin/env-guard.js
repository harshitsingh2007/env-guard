#!/usr/bin/env node
import fs from 'node:fs/promises';
import { parseEnvContent } from '../src/parser/dotenvParser.js';
import { auditFiles } from '../src/services/auditService.js';
import { generateExampleEnv } from '../src/utils/exampleGenerator.js';
import { formatAuditCsv, formatValidationMarkdown } from '../src/utils/formatReport.js';

function printHelp() {
  console.log(`env-guard CLI

Usage:
  env-guard check --env .env [--schema env.schema.json] [--format json|markdown]
  env-guard diff --env .env --example .env.example
  env-guard scan --env .env [--format json|csv]
  env-guard init-example --env .env [--schema env.schema.json]
  env-guard --help`);
}

function getFlag(args, name) {
  const idx = args.indexOf(name);
  return idx !== -1 && idx + 1 < args.length ? args[idx + 1] : undefined;
}

async function main() {
  const args = process.argv.slice(2);
  const cmd = args[0];

  if (!cmd || cmd === '--help' || cmd === '-h') {
    printHelp();
    return;
  }

  const envPath = getFlag(args, '--env') || '.env';
  const schemaPath = getFlag(args, '--schema') || null;
  const examplePath = getFlag(args, '--example') || '.env.example';
  const format = getFlag(args, '--format') || 'json';

  if (cmd === 'check') {
    const result = await auditFiles({ envPath, schemaPath });
    if (format === 'markdown' && result.schemaValidation && schemaPath) {
      const schemaObj = JSON.parse(await fs.readFile(schemaPath, 'utf8'));
      process.stdout.write(formatValidationMarkdown(result.schemaValidation, schemaObj));
    } else {
      console.log(JSON.stringify(result, null, 2));
    }
    if (result.schemaValidation && !result.schemaValidation.valid) {
      process.exitCode = 1;
    }
    return;
  }

  if (cmd === 'diff') {
    const result = await auditFiles({ envPath, examplePath });
    console.log(JSON.stringify(result.exampleDiff, null, 2));
    if (result.exampleDiff && !result.exampleDiff.inSync) {
      process.exitCode = 1;
    }
    return;
  }

  if (cmd === 'scan') {
    const result = await auditFiles({ envPath });
    if (format === 'csv') {
      process.stdout.write(formatAuditCsv(result.secrets));
    } else {
      console.log(JSON.stringify(result.secrets, null, 2));
    }
    if (result.secrets.some((item) => item.severity === 'high')) {
      process.exitCode = 1;
    }
    return;
  }

  if (cmd === 'init-example') {
    const parsedEnv = parseEnvContent(await fs.readFile(envPath, 'utf8'));
    const schemaObj = schemaPath ? JSON.parse(await fs.readFile(schemaPath, 'utf8')) : {};
    process.stdout.write(generateExampleEnv(parsedEnv.values, schemaObj));
    return;
  }

  console.error(`Unknown command: ${cmd}`);
  process.exitCode = 1;
}

main().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
