// Coverage Brief store, password session, and JSON API.
// Persistent files live under DATA_DIR/coverage-brief, the same volume used for
// form copies, blobs, and lead data.

import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import {
  BODY_SIZES,
  CATEGORIES,
  DEFAULT_SETTINGS,
  FONT_PAIRINGS,
  SEED_ISSUE,
  markdownToSections,
  withMarkdown,
} from './coverage-brief-seed.mjs';

const COOKIE = 'lhi_cb_admin';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX = 8;
const loginAttempts = new Map();

const dataRoot = () => process.env.DATA_DIR || '/data';
const storeDir = () => path.join(dataRoot(), 'coverage-brief');
const issuesPath = () => path.join(storeDir(), 'issues.json');
const settingsPath = () => path.join(storeDir(), 'settings.json');

export function adminPassword() {
  return process.env.COVERAGE_BRIEF_ADMIN_PASSWORD || process.env.LHI_LEADS_PASSWORD || '';
}

function sessionSecret() {
  return process.env.COVERAGE_BRIEF_SESSION_SECRET || adminPassword();
}

function json(res, status, body, extraHeaders = {}) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...extraHeaders,
  });
  res.end(payload);
}

function safeEqual(a, b) {
  const left = createHmac('sha256', 'lhi-cb-compare').update(String(a)).digest();
  const right = createHmac('sha256', 'lhi-cb-compare').update(String(b)).digest();
  return timingSafeEqual(left, right);
}

function parseCookies(header) {
  const out = {};
  String(header || '').split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx === -1) return;
    out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  });
  return out;
}

function signSession(expiresAt, nonce) {
  const payload = `v1.${expiresAt}.${nonce}`;
  const sig = createHmac('sha256', sessionSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function readSession(token) {
  if (!token || !sessionSecret()) return null;
  const parts = String(token).split('.');
  if (parts.length !== 4 || parts[0] !== 'v1') return null;
  const expiresAt = Number(parts[1]);
  const nonce = parts[2];
  const expected = signSession(expiresAt, nonce);
  if (!safeEqual(token, expected)) return null;
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) return null;
  return { expiresAt };
}

function cookieHeader(value, req, maxAgeSec) {
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
  const secure = proto === 'https' || process.env.NODE_ENV === 'production';
  const parts = [
    `${COOKIE}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSec}`,
  ];
  if (secure) parts.push('Secure');
  return parts.join('; ');
}

function clientIp(req) {
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return forwarded || (req.socket && req.socket.remoteAddress) || 'unknown';
}

function tooManyLogins(ip) {
  const now = Date.now();
  const row = loginAttempts.get(ip) || { count: 0, start: now };
  if (now - row.start > LOGIN_WINDOW_MS) {
    loginAttempts.set(ip, { count: 0, start: now });
    return false;
  }
  return row.count >= LOGIN_MAX;
}

function recordLoginFailure(ip) {
  const now = Date.now();
  const row = loginAttempts.get(ip) || { count: 0, start: now };
  if (now - row.start > LOGIN_WINDOW_MS) {
    loginAttempts.set(ip, { count: 1, start: now });
    return;
  }
  row.count += 1;
  loginAttempts.set(ip, row);
}

function clearLoginFailures(ip) {
  loginAttempts.delete(ip);
}

export function resetCoverageBriefAuthState() {
  loginAttempts.clear();
  storeReady = null;
}

async function readJson(file, fallback) {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8'));
  } catch (err) {
    if (err && err.code === 'ENOENT') return fallback;
    throw err;
  }
}

async function writeJson(file, value) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${Date.now()}.${Math.random().toString(16).slice(2)}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(value, null, 2) + '\n', { mode: 0o600 });
  await fs.rename(tmp, file);
}

let storeReady = null;
export async function ensureCoverageBriefStore() {
  if (!storeReady) {
    storeReady = (async () => {
      await fs.mkdir(storeDir(), { recursive: true });
      try {
        await fs.access(issuesPath());
      } catch {
        await writeJson(issuesPath(), { issues: [withMarkdown(SEED_ISSUE)] });
      }
      try {
        await fs.access(settingsPath());
      } catch {
        await writeJson(settingsPath(), DEFAULT_SETTINGS);
      }
    })().catch((err) => {
      storeReady = null;
      throw err;
    });
  }
  return storeReady;
}

function sortIssues(issues) {
  return [...issues].sort((a, b) => {
    if (a.publishedAt === b.publishedAt) return (b.issueNumber || 0) - (a.issueNumber || 0);
    return a.publishedAt < b.publishedAt ? 1 : -1;
  });
}

async function loadIssues() {
  await ensureCoverageBriefStore();
  const data = await readJson(issuesPath(), { issues: [] });
  return Array.isArray(data.issues) ? data.issues.map(withMarkdown) : [];
}

async function saveIssues(issues) {
  await writeJson(issuesPath(), { issues: sortIssues(issues).map(withMarkdown) });
}

async function loadSettings() {
  await ensureCoverageBriefStore();
  const settings = await readJson(settingsPath(), DEFAULT_SETTINGS);
  return normalizeSettings(settings);
}

function normalizeSettings(input = {}) {
  const fontPairing = FONT_PAIRINGS[input.fontPairing] ? input.fontPairing : DEFAULT_SETTINGS.fontPairing;
  const bodySize = BODY_SIZES.includes(Number(input.bodySize)) ? Number(input.bodySize) : DEFAULT_SETTINGS.bodySize;
  return { fontPairing, bodySize };
}

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function normalizeIssue(input, existing = {}) {
  const title = String(input.title ?? existing.title ?? '').trim();
  const publishedAt = String(input.publishedAt ?? existing.publishedAt ?? '').trim();
  const category = String(input.category ?? existing.category ?? '').trim();
  const status = String(input.status ?? existing.status ?? 'draft').trim();
  const slug = slugify(input.slug ?? existing.slug ?? `${publishedAt}-${title}`);
  const bodyMarkdown = String(
    input.bodyMarkdown ?? existing.bodyMarkdown ?? '',
  );
  const sections = input.bodyMarkdown != null
    ? markdownToSections(bodyMarkdown)
    : (Array.isArray(input.sections) && input.sections.length
      ? input.sections
      : markdownToSections(bodyMarkdown || existing.bodyMarkdown || ''));
  const keyTakeaways = Array.isArray(input.keyTakeaways)
    ? input.keyTakeaways.map((item) => String(item).trim()).filter(Boolean)
    : String(input.keyTakeawaysText || '')
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean);

  if (!title) throw Object.assign(new Error('Title is required'), { status: 400 });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(publishedAt)) {
    throw Object.assign(new Error('Publish date must be YYYY-MM-DD'), { status: 400 });
  }
  if (!CATEGORIES.includes(category)) {
    throw Object.assign(new Error('Category must be Health, Life, Medicare, or Annuities'), { status: 400 });
  }
  if (!['draft', 'published'].includes(status)) {
    throw Object.assign(new Error('Status must be draft or published'), { status: 400 });
  }
  if (!slug) throw Object.assign(new Error('Slug is required'), { status: 400 });

  return withMarkdown({
    slug,
    issueNumber: Number(input.issueNumber ?? existing.issueNumber ?? 1) || 1,
    title,
    subtitle: String(input.subtitle ?? existing.subtitle ?? '').trim(),
    publishedAt,
    category,
    readTime: String(input.readTime ?? existing.readTime ?? '4 min read').trim() || '4 min read',
    status,
    keyTakeaways: keyTakeaways.length ? keyTakeaways : (existing.keyTakeaways || []),
    sections: sections.length ? sections : (existing.sections || []),
    bodyMarkdown: bodyMarkdown || undefined,
  });
}

function requireConfigured(res) {
  if (adminPassword()) return true;
  json(res, 503, { error: 'Coverage Brief editor is not configured.' });
  return false;
}

function requireSession(req, res) {
  if (!requireConfigured(res)) return false;
  const cookies = parseCookies(req.headers.cookie);
  if (!readSession(cookies[COOKIE])) {
    json(res, 401, { error: 'Sign in required.' });
    return false;
  }
  return true;
}

async function readJsonBody(req, readBody) {
  const raw = await readBody(req);
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    throw Object.assign(new Error('Invalid JSON'), { status: 400 });
  }
}

export async function handleCoverageBriefApi(req, res, url, readBody) {
  const pathname = url.pathname.replace(/\/+$/, '') || '/';
  if (!pathname.startsWith('/api/coverage-brief')) return false;

  try {
    if (pathname === '/api/coverage-brief/public' && req.method === 'GET') {
      const [issues, settings] = await Promise.all([loadIssues(), loadSettings()]);
      json(res, 200, {
        settings,
        issues: sortIssues(issues.filter((issue) => issue.status === 'published')),
      });
      return true;
    }

    if (pathname === '/api/coverage-brief/admin/session' && req.method === 'GET') {
      if (!adminPassword()) {
        json(res, 503, { authenticated: false, configured: false, error: 'Coverage Brief editor is not configured.' });
        return true;
      }
      const cookies = parseCookies(req.headers.cookie);
      json(res, 200, { authenticated: Boolean(readSession(cookies[COOKIE])), configured: true });
      return true;
    }

    if (pathname === '/api/coverage-brief/admin/login' && req.method === 'POST') {
      if (!requireConfigured(res)) return true;
      const ip = clientIp(req);
      if (tooManyLogins(ip)) {
        json(res, 429, { error: 'Too many sign-in attempts. Try again later.' });
        return true;
      }
      const body = await readJsonBody(req, readBody);
      if (!safeEqual(body.password || '', adminPassword())) {
        recordLoginFailure(ip);
        json(res, 401, { error: 'That password did not match.' });
        return true;
      }
      clearLoginFailures(ip);
      const expiresAt = Date.now() + SESSION_TTL_MS;
      const token = signSession(expiresAt, randomBytes(12).toString('hex'));
      json(res, 200, { ok: true }, { 'Set-Cookie': cookieHeader(token, req, Math.floor(SESSION_TTL_MS / 1000)) });
      return true;
    }

    if (pathname === '/api/coverage-brief/admin/logout' && req.method === 'POST') {
      json(res, 200, { ok: true }, { 'Set-Cookie': cookieHeader('', req, 0) });
      return true;
    }

    if (pathname === '/api/coverage-brief/admin/issues' && req.method === 'GET') {
      if (!requireSession(req, res)) return true;
      const [issues, settings] = await Promise.all([loadIssues(), loadSettings()]);
      json(res, 200, { settings, issues: sortIssues(issues) });
      return true;
    }

    if (pathname === '/api/coverage-brief/admin/issues' && req.method === 'POST') {
      if (!requireSession(req, res)) return true;
      const body = await readJsonBody(req, readBody);
      const issues = await loadIssues();
      const issue = normalizeIssue({ status: 'draft', ...body });
      if (issues.some((item) => item.slug === issue.slug)) {
        json(res, 409, { error: 'An issue with that slug already exists.' });
        return true;
      }
      issues.push(issue);
      await saveIssues(issues);
      json(res, 201, { issue });
      return true;
    }

    const issueMatch = pathname.match(/^\/api\/coverage-brief\/admin\/issues\/([^/]+)$/);
    if (issueMatch && (req.method === 'PUT' || req.method === 'DELETE')) {
      if (!requireSession(req, res)) return true;
      const slug = decodeURIComponent(issueMatch[1]);
      const issues = await loadIssues();
      const index = issues.findIndex((item) => item.slug === slug);
      if (index === -1) {
        json(res, 404, { error: 'Issue not found.' });
        return true;
      }
      if (req.method === 'DELETE') {
        const [removed] = issues.splice(index, 1);
        await saveIssues(issues);
        json(res, 200, { ok: true, slug: removed.slug });
        return true;
      }
      const body = await readJsonBody(req, readBody);
      const next = normalizeIssue(body, issues[index]);
      if (next.slug !== slug && issues.some((item) => item.slug === next.slug)) {
        json(res, 409, { error: 'An issue with that slug already exists.' });
        return true;
      }
      issues[index] = next;
      await saveIssues(issues);
      json(res, 200, { issue: next });
      return true;
    }

    if (pathname === '/api/coverage-brief/admin/settings' && req.method === 'PUT') {
      if (!requireSession(req, res)) return true;
      const body = await readJsonBody(req, readBody);
      const settings = normalizeSettings(body);
      await writeJson(settingsPath(), settings);
      json(res, 200, { settings });
      return true;
    }

    json(res, 404, { error: 'Not found.' });
    return true;
  } catch (err) {
    json(res, err.status || 500, { error: err.status ? err.message : 'Server error.' });
    return true;
  }
}
