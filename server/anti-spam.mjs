// Layered anti-spam for every public intake, lead, contact, and application POST.
// Obvious bot traps return a silent drop so scrapers do not adapt; mistyped
// phone/state/email from a real person returns a 400 they can correct.
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';

export const US_STATES = new Set([
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'DC', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA',
  'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ', 'NM',
  'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA',
  'WV', 'WI', 'WY',
]);

const STATE_NAMES = {
  alabama: 'AL', alaska: 'AK', arizona: 'AZ', arkansas: 'AR', california: 'CA', colorado: 'CO',
  connecticut: 'CT', delaware: 'DE', 'district of columbia': 'DC', 'washington dc': 'DC',
  'washington d.c.': 'DC', florida: 'FL', georgia: 'GA', hawaii: 'HI', idaho: 'ID', illinois: 'IL',
  indiana: 'IN', iowa: 'IA', kansas: 'KS', kentucky: 'KY', louisiana: 'LA', maine: 'ME',
  maryland: 'MD', massachusetts: 'MA', michigan: 'MI', minnesota: 'MN', mississippi: 'MS',
  missouri: 'MO', montana: 'MT', nebraska: 'NE', nevada: 'NV', 'new hampshire': 'NH',
  'new jersey': 'NJ', 'new mexico': 'NM', 'new york': 'NY', 'north carolina': 'NC',
  'north dakota': 'ND', ohio: 'OH', oklahoma: 'OK', oregon: 'OR', pennsylvania: 'PA',
  'rhode island': 'RI', 'south carolina': 'SC', 'south dakota': 'SD', tennessee: 'TN',
  texas: 'TX', utah: 'UT', vermont: 'VT', virginia: 'VA', washington: 'WA',
  'west virginia': 'WV', wisconsin: 'WI', wyoming: 'WY',
};

const HONEYPOT_KEYS = ['bot-field', 'bot_field', 'website', 'company_url', 'fax', 'hp_company'];
const TOKEN_TTL_MS = () => Number(process.env.FORM_TOKEN_TTL_MS || 4 * 60 * 60 * 1000);
const MIN_FILL_MS = () => Number(process.env.FORM_MIN_FILL_MS || 3000);
const usedNonces = new Map();
const rateBuckets = new Map();
let cachedSecret = null;

const EMAIL_RE = /^[a-z0-9](?:[a-z0-9._%+-]{0,62}[a-z0-9])?@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

const SPAM_PATTERNS = [
  /robertnox/i,
  /hello i am wrote/i,
  /wrote about (the |your )?prices?/i,
  /price for reseller/i,
  /\breseller\b/i,
  /\b(viagra|cialis|crypto giveaway|seo backlink)\b/i,
];

const URL_OR_HTML = /https?:\/\/|www\.|<\/?[a-z][\s\S]*>/i;

function dataDir() {
  return process.env.DATA_DIR || '/data';
}

function prune(map, maxAge) {
  const now = Date.now();
  for (const [k, v] of map) {
    if (now - v > maxAge) map.delete(k);
  }
}

export async function getChallengeSecret() {
  if (process.env.FORM_CHALLENGE_SECRET) return process.env.FORM_CHALLENGE_SECRET;
  if (process.env.APPROVAL_SECRET) return process.env.APPROVAL_SECRET;
  if (cachedSecret) return cachedSecret;
  const file = path.join(dataDir(), '.form-challenge-secret');
  try {
    cachedSecret = (await fs.readFile(file, 'utf8')).trim();
    if (cachedSecret) return cachedSecret;
  } catch { /* create below */ }
  cachedSecret = randomBytes(32).toString('hex');
  try {
    await fs.mkdir(dataDir(), { recursive: true });
    await fs.writeFile(file, cachedSecret, { mode: 0o600 });
  } catch (err) {
    console.error('could not persist form challenge secret', err);
  }
  return cachedSecret;
}

function sign(secret, payload) {
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export async function issueFormToken() {
  const secret = await getChallengeSecret();
  const issuedAt = Date.now();
  const nonce = randomBytes(16).toString('hex');
  const payload = `v1.${issuedAt}.${nonce}`;
  return {
    token: `${payload}.${sign(secret, payload)}`,
    issuedAt,
    minFillMs: MIN_FILL_MS(),
    ttlMs: TOKEN_TTL_MS(),
    turnstile: Boolean(process.env.TURNSTILE_SECRET_KEY),
  };
}

export async function verifyFormToken(token) {
  if (!token || typeof token !== 'string') return { ok: false, reason: 'missing-token' };
  const parts = token.split('.');
  if (parts.length !== 4 || parts[0] !== 'v1') return { ok: false, reason: 'malformed-token' };
  const issuedAt = Number(parts[1]);
  const nonce = parts[2];
  const mac = parts[3];
  if (!Number.isFinite(issuedAt) || !/^[a-f0-9]{32}$/.test(nonce) || !mac) {
    return { ok: false, reason: 'malformed-token' };
  }
  const secret = await getChallengeSecret();
  const payload = `v1.${issuedAt}.${nonce}`;
  if (!safeEqual(mac, sign(secret, payload))) return { ok: false, reason: 'tampered-token' };
  const age = Date.now() - issuedAt;
  if (age < MIN_FILL_MS()) return { ok: false, reason: 'too-fast', issuedAt };
  if (age > TOKEN_TTL_MS() || age < 0) return { ok: false, reason: 'expired-token' };
  prune(usedNonces, TOKEN_TTL_MS());
  if (usedNonces.has(nonce)) return { ok: false, reason: 'replayed-token' };
  return { ok: true, nonce, issuedAt };
}

export function consumeToken(nonce) {
  if (nonce) usedNonces.set(nonce, Date.now());
}

export function clientIp(headers = {}, fallback = '') {
  const xf = headers['x-forwarded-for'] || headers['X-Forwarded-For'];
  if (xf) return String(xf).split(',')[0].trim();
  const real = headers['x-real-ip'] || headers['X-Real-IP'];
  if (real) return String(real).trim();
  return String(fallback || '').replace(/^::ffff:/, '');
}

function hitLimit(key, windowMs, max) {
  const now = Date.now();
  const stamps = (rateBuckets.get(key) || []).filter((t) => now - t < windowMs);
  if (stamps.length >= max) {
    rateBuckets.set(key, stamps);
    return false;
  }
  stamps.push(now);
  rateBuckets.set(key, stamps);
  return true;
}

export function checkRateLimit({ ip, email }) {
  const ipMax = Number(process.env.FORM_RATE_IP_MAX || 8);
  const ipDayMax = Number(process.env.FORM_RATE_IP_DAY_MAX || 25);
  const emailMax = Number(process.env.FORM_RATE_EMAIL_MAX || 4);
  const globalMax = Number(process.env.FORM_RATE_GLOBAL_MAX || 40);
  if (!hitLimit('global:burst', 60 * 1000, globalMax)) return { ok: false, reason: 'rate-global' };
  if (ip && !hitLimit('ip:10m:' + ip, 10 * 60 * 1000, ipMax)) return { ok: false, reason: 'rate-ip' };
  if (ip && !hitLimit('ip:1d:' + ip, 24 * 60 * 60 * 1000, ipDayMax)) return { ok: false, reason: 'rate-ip-day' };
  const normalized = normalizeEmail(email);
  if (normalized && !hitLimit('email:1h:' + normalized, 60 * 60 * 1000, emailMax)) {
    return { ok: false, reason: 'rate-email' };
  }
  return { ok: true };
}

export function resetAntiSpamState() {
  usedNonces.clear();
  rateBuckets.clear();
  cachedSecret = null;
}

export function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

export function isValidEmail(value) {
  const email = normalizeEmail(value);
  if (!email || email.length > 254) return false;
  if (email.includes('..')) return false;
  return EMAIL_RE.test(email);
}

export function digitsOnly(value) {
  return String(value || '').replace(/\D/g, '');
}

export function normalizeUsPhone(value) {
  let d = digitsOnly(value);
  if (d.length === 11 && d.startsWith('1')) d = d.slice(1);
  return d;
}

function isRepeatingOrSequential(d) {
  if (/^(\d)\1{9}$/.test(d)) return true;
  const counts = {};
  for (const ch of d) counts[ch] = (counts[ch] || 0) + 1;
  if (Math.max(...Object.values(counts)) >= 8) return true;
  if ('01234567890123456789'.includes(d) || '98765432109876543210'.includes(d)) return true;
  if (/^(\d)\1{2,}(\d)\2{2,}/.test(d) && new Set(d).size <= 3) return true;
  return false;
}

export function isValidUsPhone(value) {
  const d = normalizeUsPhone(value);
  if (d.length !== 10) return false;
  const area = d.slice(0, 3);
  const exchange = d.slice(3, 6);
  if (area[0] < '2' || exchange[0] < '2') return false;
  if (area.endsWith('11') || exchange.endsWith('11')) return false;
  if (area === '555') return false;
  if (isRepeatingOrSequential(d)) return false;
  return true;
}

export function normalizeState(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  const upper = raw.toUpperCase();
  if (US_STATES.has(upper)) return upper;
  return STATE_NAMES[raw.toLowerCase()] || '';
}

export function isValidUsState(value) {
  return Boolean(normalizeState(value));
}

export function honeypotFilled(data = {}) {
  return HONEYPOT_KEYS.some((key) => String(data[key] || '').trim() !== '');
}

function textFields(data = {}) {
  return [
    data.name, data.fullName, data.firstName, data.lastName, data.companyName,
    data.message, data.notes, data.details, data.subject, data.primaryInterest,
  ].map((v) => String(v || '')).join('\n');
}

export function looksLikeSpam(data = {}) {
  const blob = textFields(data);
  if (SPAM_PATTERNS.some((re) => re.test(blob))) return true;
  const name = [data.name, data.fullName, data.firstName, data.lastName, data.companyName].filter(Boolean).join(' ');
  if (URL_OR_HTML.test(name)) return true;
  if (data.message && URL_OR_HTML.test(String(data.message)) && String(data.message).length < 40) return true;
  if (name && /[0-9]{5,}/.test(name)) return true;
  const compact = name.replace(/\s+/g, '');
  if (compact.length >= 8 && !/[aeiou]/i.test(compact) && /[a-z]/i.test(compact)) return true;
  return false;
}

export async function verifyTurnstile(token, ip) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return { ok: true, skipped: true };
  if (!token) return { ok: false, reason: 'missing-turnstile' };
  try {
    const body = new URLSearchParams({ secret, response: String(token) });
    if (ip) body.set('remoteip', ip);
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
    const json = await res.json().catch(() => ({}));
    return json.success ? { ok: true } : { ok: false, reason: 'turnstile-failed' };
  } catch (err) {
    console.error('turnstile verify failed', err);
    return { ok: false, reason: 'turnstile-error' };
  }
}

const silent = (reason) => ({ action: 'drop', status: 200, reason, body: { ok: true } });
const reject = (reason, message) => ({ action: 'reject', status: 400, reason, body: { ok: false, error: message } });

export async function evaluateSubmission(data = {}, { ip = '', requirePhone = false, requireEmail = true, requireState = false } = {}) {
  if (honeypotFilled(data)) return silent('honeypot');

  const rate = checkRateLimit({ ip, email: data.email });
  if (!rate.ok) return silent(rate.reason);

  const tokenCheck = await verifyFormToken(data.formToken || data.challengeToken || data['form-token']);
  if (!tokenCheck.ok) return silent(tokenCheck.reason);

  const turnstile = await verifyTurnstile(data['cf-turnstile-response'] || data.turnstileToken, ip);
  if (!turnstile.ok) return silent(turnstile.reason);

  if (looksLikeSpam(data)) {
    consumeToken(tokenCheck.nonce);
    return silent('spam-pattern');
  }

  if (requireEmail || data.email) {
    if (!isValidEmail(data.email)) return reject('invalid-email', 'Please enter a valid email address.');
  }
  if (requirePhone || data.phone) {
    if (!isValidUsPhone(data.phone)) return reject('invalid-phone', 'Please enter a valid 10-digit US phone number.');
  }
  const stateValue = data.state || data.hqState;
  if (requireState || (stateValue && !/^\d{5}$/.test(String(stateValue).trim()))) {
    if (!isValidUsState(stateValue)) return reject('invalid-state', 'Please choose a valid US state.');
  }

  consumeToken(tokenCheck.nonce);
  return { action: 'allow', status: 200, reason: 'ok', nonce: tokenCheck.nonce, body: { ok: true } };
}

export function stripGuardFields(data = {}) {
  const clean = { ...data };
  for (const key of [
    ...HONEYPOT_KEYS, 'formToken', 'challengeToken', 'form-token', 'cf-turnstile-response',
    'turnstileToken', 'formStartedAt',
  ]) delete clean[key];
  return clean;
}
