// Production server for lifehealthinc.org on Coolify. Replaces what Netlify provided:
//   1. static hosting of dist/ with single-page-app fallback
//   2. /.netlify/functions/<name>, running the same handler files unchanged
//   3. Netlify Forms: a form POST to "/" is saved to disk, then handed to the
//      submission-created function exactly as Netlify did
// No dependencies, on purpose: nothing here to patch or break at build time.
import http from 'node:http';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(HERE, '..', 'dist');
const FUNCTIONS = path.join(HERE, '..', 'netlify', 'functions');
const DATA = process.env.DATA_DIR || '/data';
const PORT = Number(process.env.PORT || 3000);
const MAX_BODY = 1_000_000;

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml',
};

const SECURITY = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Strict-Transport-Security': 'max-age=31536000',
};

const MATTHEW_PROFILE = '/brokers/matthew-anderson';
const FORMER_AGENT_PATHS = new Set([
  '/brokers/justin-brabant',
  '/justin-brabant',
  '/brokers/payton-ferguson',
  '/payton-ferguson',
  '/brokers/christian-buot',
  '/christian-buot',
  '/brokers/demarco-carter',
  '/demarco-carter',
  '/brokers/adam-phillips',
  '/adam-phillips',
  '/brokers/luis-sierra',
  '/luis-sierra',
  '/brokers/phoenix',
  '/phoenix',
]);

function formerAgentRedirect(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (FORMER_AGENT_PATHS.has(path)) return MATTHEW_PROFILE;
  if (path.startsWith('/brokers/') && path !== MATTHEW_PROFILE) return MATTHEW_PROFILE;
  return null;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) { reject(Object.assign(new Error('too large'), { status: 413 })); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

const handlers = new Map();
async function loadHandler(name) {
  if (!/^[a-z0-9-]+$/.test(name)) return null;
  if (handlers.has(name)) return handlers.get(name);
  try {
    await fs.access(path.join(FUNCTIONS, name + '.js'));
  } catch {
    return null;
  }
  const mod = await import(pathToFileURL(path.join(FUNCTIONS, name + '.js')).href);
  handlers.set(name, mod.handler);
  return mod.handler;
}

function toEvent(req, url, body) {
  return {
    httpMethod: req.method,
    headers: req.headers,
    body,
    isBase64Encoded: false,
    path: url.pathname,
    rawUrl: url.href,
    queryStringParameters: Object.fromEntries(url.searchParams),
  };
}

async function runFunction(handler, event, res) {
  const out = (await handler(event)) || { statusCode: 204 };
  res.writeHead(out.statusCode || 200, { ...SECURITY, ...(out.headers || {}) });
  res.end(out.body ?? '');
}

// Netlify Forms replacement: keep a searchable copy on disk, then trigger the same email flow.
async function handleForm(req, res, body) {
  const params = new URLSearchParams(body);
  const data = Object.fromEntries(params);
  const formName = data['form-name'];
  if (!formName || !/^[a-z0-9-]+$/i.test(formName)) { res.writeHead(400, SECURITY); return res.end('bad form'); }
  if (data['bot-field']) { res.writeHead(200, SECURITY); return res.end('ok'); } // honeypot
  delete data['form-name'];
  const entry = { form_name: formName, received_at: new Date().toISOString(), data };
  await fs.mkdir(path.join(DATA, 'forms'), { recursive: true });
  await fs.appendFile(path.join(DATA, 'forms', formName + '.jsonl'), JSON.stringify(entry) + '\n', { mode: 0o600 });
  res.writeHead(200, SECURITY);
  res.end('ok');
  // After the visitor has their answer, run the emails; failures are logged, never shown.
  try {
    const handler = await loadHandler('submission-created');
    if (handler) await handler({ httpMethod: 'POST', headers: req.headers, body: JSON.stringify({ payload: { form_name: formName, data } }) });
  } catch (err) {
    console.error('submission-created failed', err);
  }
}

async function serveStatic(req, res, pathname) {
  let rel;
  try { rel = decodeURIComponent(pathname); } catch { res.writeHead(400, SECURITY); return res.end('bad path'); }
  const resolved = path.normalize(path.join(DIST, rel));
  if (resolved !== DIST && !resolved.startsWith(DIST + path.sep)) { res.writeHead(403, SECURITY); return res.end('forbidden'); }
  // /about serves the prerendered about.html (page-specific SEO tags), as Netlify's pretty URLs did.
  const candidates = [resolved, resolved + '.html', path.join(resolved, 'index.html')];
  for (const c of candidates) {
    try {
      const st = await fs.stat(c);
      if (!st.isFile()) continue;
      const ext = path.extname(c).toLowerCase();
      const immutable = c.includes(path.sep + 'assets' + path.sep) && /-[A-Za-z0-9_-]{8,}\./.test(path.basename(c));
      res.writeHead(200, {
        ...SECURITY,
        'Content-Type': TYPES[ext] || 'application/octet-stream',
        'Content-Length': st.size,
        'Cache-Control': immutable ? 'public, max-age=31536000, immutable' : ext === '.html' ? 'no-cache' : 'public, max-age=3600',
      });
      return req.method === 'HEAD' ? res.end() : res.end(await fs.readFile(c));
    } catch { /* try next */ }
  }
  // Single-page app: unknown paths load the app, which routes client-side.
  if (path.extname(rel)) { res.writeHead(404, SECURITY); return res.end('not found'); }
  const html = await fs.readFile(path.join(DIST, 'index.html'));
  res.writeHead(200, { ...SECURITY, 'Content-Type': TYPES['.html'], 'Cache-Control': 'no-cache' });
  res.end(req.method === 'HEAD' ? undefined : html);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/healthz') { res.writeHead(200, SECURITY); return res.end('ok'); }

    const agentRedirect = formerAgentRedirect(url.pathname);
    if (agentRedirect) {
      res.writeHead(301, { ...SECURITY, Location: agentRedirect });
      return res.end();
    }

    const fn = url.pathname.match(/^\/\.netlify\/functions\/([^/]+)\/?$/);
    if (fn) {
      const handler = await loadHandler(fn[1]);
      if (!handler) { res.writeHead(404, SECURITY); return res.end('no such function'); }
      const body = req.method === 'GET' || req.method === 'HEAD' ? '' : await readBody(req);
      return await runFunction(handler, toEvent(req, url, body), res);
    }

    if (req.method === 'POST') {
      const body = await readBody(req);
      if ((req.headers['content-type'] || '').includes('application/x-www-form-urlencoded')) return await handleForm(req, res, body);
      res.writeHead(404, SECURITY);
      return res.end('not found');
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, SECURITY); return res.end('method not allowed'); }
    return await serveStatic(req, res, url.pathname);
  } catch (err) {
    console.error('request failed', req.method, req.url, err);
    if (!res.headersSent) res.writeHead(err.status || 500, SECURITY);
    res.end(err.status === 413 ? 'too large' : 'server error');
  }
});

server.listen(PORT, () => console.log('lifehealthinc listening on ' + PORT + ', data in ' + DATA));
