import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_PORT } from './config/defaults.js';
import { auditRawInputs } from './services/auditService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WEB_DIR = path.resolve(__dirname, '..', 'web');

const MIME_MAP = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    const err = new Error('Malformed JSON payload.');
    err.statusCode = 400;
    throw err;
  }
}

export function createEnvGuardServer({ webDir = WEB_DIR } = {}) {
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
      const { pathname } = url;

      if (req.method === 'GET' && pathname === '/api/health') {
        sendJson(res, 200, { status: 'ok', service: 'env-guard' });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/audit') {
        const body = await readJson(req);
        if (typeof body.envContent !== 'string') {
          sendJson(res, 400, { error: 'envContent string is required.' });
          return;
        }
        const report = auditRawInputs({
          envContent: body.envContent,
          exampleContent: typeof body.exampleContent === 'string' ? body.exampleContent : null,
          schema: body.schema && typeof body.schema === 'object' ? body.schema : null,
        });
        sendJson(res, 200, report);
        return;
      }

      if (req.method === 'GET') {
        const rel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
        const resolvedRoot = path.resolve(webDir);
        const full = path.resolve(resolvedRoot, rel);
        if (full === resolvedRoot || full.startsWith(`${resolvedRoot}${path.sep}`)) {
          try {
            const bytes = await fs.readFile(full);
            const ext = path.extname(full).toLowerCase();
            res.writeHead(200, { 'Content-Type': MIME_MAP[ext] || 'application/octet-stream' });
            res.end(bytes);
            return;
          } catch (err) {
            if (err.code !== 'ENOENT') throw err;
          }
        }
      }

      sendJson(res, 404, { error: 'Not found.' });
    } catch (err) {
      const status = err.statusCode || 500;
      sendJson(res, status, { error: status >= 500 ? 'Internal server error.' : err.message });
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const server = createEnvGuardServer();
  server.listen(DEFAULT_PORT, () => {
    console.log(`env-guard workbench running on http://localhost:${DEFAULT_PORT}`);
  });
}
