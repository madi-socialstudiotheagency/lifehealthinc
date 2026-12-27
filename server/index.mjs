// Production server for lifehealthinc.org on Coolify. Replaces what Netlify provided:
//   1. static hosting of dist/ with single-page-app fallback
//   2. /.netlify/functions/<name>, running the same handler files unchanged
//   3. Netlify Forms: a form POST to "/" is saved to disk, then handed to the
//      submission-created function exactly as Netlify did
// No dependencies, on purpose: nothing here to patch or break at build time.
import http from 'node:http';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { promisify } from 'node:util';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { clientIp, evaluateSubmission, stripGuardFields } from './anti-spam.mjs';
import { ensureCoverageBriefStore, handleCoverageBriefApi } from './coverage-brief.mjs';

const gzip = promisify(zlib.gzip);
const brotli = promisify(zlib.brotliCompress);

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(HERE, '..', 'dist');
const FUNCTIONS = path.join(HERE, '..', 'netlify', 'functions');
const dataRoot = () => process.env.DATA_DIR || '/data';
const PORT = Number(process.env.PORT || 3000);
const MAX_BODY = 1_000_000;

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml',
  '.webmanifest': 'application/manifest+json',
  '.vcf': 'text/vcard; charset=utf-8',
};

const COMPRESSIBLE = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg', '.txt', '.xml', '.webmanifest']);

const SECURITY = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Strict-Transport-Security': 'max-age=31536000',
};

const fileCache = new Map();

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
    clientIp: clientIp(req.headers, req.socket && req.socket.remoteAddress),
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
  delete data['form-name'];

  const ip = clientIp(req.headers, req.socket && req.socket.remoteAddress);
  const verdict = await evaluateSubmission(data, {
    ip,
    requireEmail: formName === 'lhi-intake',
    requirePhone: formName === 'lhi-intake',
    requireState: Boolean(data.state),
  });
  if (verdict.action === 'drop') { res.writeHead(200, SECURITY); return res.end('ok'); }
  if (verdict.action === 'reject') {
    res.writeHead(400, { ...SECURITY, 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(verdict.body));
  }

  const clean = stripGuardFields(data);
  const entry = { form_name: formName, received_at: new Date().toISOString(), data: clean };
  await fs.mkdir(path.join(dataRoot(), 'forms'), { recursive: true });
  await fs.appendFile(path.join(dataRoot(), 'forms', formName + '.jsonl'), JSON.stringify(entry) + '\n', { mode: 0o600 });
  res.writeHead(200, SECURITY);
  res.end('ok');
  // After the visitor has their answer, run the emails; failures are logged, never shown.
  try {
    const handler = await loadHandler('submission-created');
    if (handler) await handler({ httpMethod: 'POST', headers: req.headers, body: JSON.stringify({ payload: { form_name: formName, data: clean } }) });
  } catch (err) {
    console.error('submission-created failed', err);
  }
}

function cacheControl(filePath, ext) {
  const hashed = filePath.includes(path.sep + 'assets' + path.sep) && /-[A-Za-z0-9_-]{8,}\./.test(path.basename(filePath));
  if (hashed) return 'public, max-age=31536000, immutable';
  if (ext === '.html') return 'no-cache';
  if (['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.ico', '.woff', '.woff2'].includes(ext)) {
    return 'public, max-age=604800, stale-while-revalidate=86400';
  }
  return 'public, max-age=3600';
}

function pickEncoding(req, ext) {
  if (!COMPRESSIBLE.has(ext)) return null;
  const accept = String(req.headers['accept-encoding'] || '');
  if (/\bbr\b/.test(accept)) return 'br';
  if (/\bgzip\b/.test(accept)) return 'gzip';
  return null;
}

async function loadCached(filePath) {
  const st = await fs.stat(filePath);
  if (!st.isFile()) return null;
  const hit = fileCache.get(filePath);
  if (hit && hit.mtimeMs === st.mtimeMs && hit.size === st.size) return hit;
  const raw = await fs.readFile(filePath);
  const entry = {
    raw,
    size: st.size,
    mtimeMs: st.mtimeMs,
    etag: `"${st.size.toString(16)}-${Math.trunc(st.mtimeMs).toString(16)}"`,
    gzip: null,
    br: null,
  };
  fileCache.set(filePath, entry);
  return entry;
}

async function encodedBody(entry, encoding) {
  if (!encoding) return entry.raw;
  if (encoding === 'br') {
    if (!entry.br) entry.br = await brotli(entry.raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } });
    return entry.br;
  }
  if (!entry.gzip) entry.gzip = await gzip(entry.raw, { level: 6 });
  return entry.gzip;
}

async function sendFile(req, res, filePath, ext) {
  const entry = await loadCached(filePath);
  if (!entry) return false;
  const encoding = pickEncoding(req, ext);
  const body = await encodedBody(entry, encoding);
  const headers = {
    ...SECURITY,
    'Content-Type': TYPES[ext] || 'application/octet-stream',
    'Content-Length': body.length,
    'Cache-Control': cacheControl(filePath, ext),
    ETag: entry.etag,
    Vary: 'Accept-Encoding',
  };
  if (encoding) headers['Content-Encoding'] = encoding;
  if (ext === '.vcf') headers['Content-Disposition'] = 'attachment; filename="Matthew-Anderson.vcf"';
  if (req.headers['if-none-match'] === entry.etag) {
    res.writeHead(304, headers);
    res.end();
    return true;
  }
  res.writeHead(200, headers);
  if (req.method === 'HEAD') res.end();
  else res.end(body);
  return true;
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
      const ext = path.extname(c).toLowerCase() || '.html';
      if (await sendFile(req, res, c, ext === '' ? '.html' : ext)) return;
    } catch { /* try next */ }
  }
  // Single-page app: unknown paths load the app, which routes client-side.
  if (path.extname(rel)) { res.writeHead(404, SECURITY); return res.end('not found'); }
  await sendFile(req, res, path.join(DIST, 'index.html'), '.html');
}

export function createServer() {
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      if (url.pathname === '/healthz') { res.writeHead(200, SECURITY); return res.end('ok'); }

      const agentRedirect = formerAgentRedirect(url.pathname);
      if (agentRedirect) {
        res.writeHead(301, { ...SECURITY, Location: agentRedirect });
        return res.end();
      }

      const newsletterPath = url.pathname.replace(/\/+$/, '') || '/';
      if (newsletterPath === '/newsletter') {
        res.writeHead(301, { ...SECURITY, Location: '/coverage-brief' });
        return res.end();
      }

      const fn = url.pathname.match(/^\/\.netlify\/functions\/([^/]+)\/?$/);
      if (fn) {
        const handler = await loadHandler(fn[1]);
        if (!handler) { res.writeHead(404, SECURITY); return res.end('no such function'); }
        const body = req.method === 'GET' || req.method === 'HEAD' ? '' : await readBody(req);
        return await runFunction(handler, toEvent(req, url, body), res);
      }

      if (url.pathname.startsWith('/api/coverage-brief')) {
        const handled = await handleCoverageBriefApi(req, res, url, readBody);
        if (handled) return;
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
}

const isMain = process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  ensureCoverageBriefStore()
    .catch((err) => console.error('coverage brief store seed failed', err))
    .finally(() => {
      createServer().listen(PORT, () => console.log('lifehealthinc listening on ' + PORT + ', data in ' + dataRoot()));
    });
}
