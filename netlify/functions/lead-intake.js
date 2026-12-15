// Single entry point for every public form on lifehealthinc.org (quote, contact,
// partner, referral, newsletter, illustration). Replaces the Base44 Lead and
// Newsletter records and the GoHighLevel sync. Runs on the Coolify server.
//
// Each submission is checked against the block list and rate limits in
// lead-alert.js, saved as one line in /data/leads.jsonl, and emailed to Matthew.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { isBlocked, notify } from './lead-alert.js';

const DATA = process.env.DATA_DIR || '/data';
const KINDS = new Set(['Lead', 'Newsletter']);

const okOrigin = (h) => {
  const o = h.origin || h.referer || '';
  return /^https:\/\/([a-z0-9-]+\.)?lifehealthinc\.org(\/|$)/.test(o);
};

const json = (statusCode, obj) => ({ statusCode, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(obj) });

export const handler = async (event) => {
  try {
    const headers = event.headers || {};
    if (event.httpMethod !== 'POST' || !okOrigin(headers)) return json(403, { ok: false });
    if ((event.body || '').length > 20000) return json(413, { ok: false });
    const { kind = 'Lead', data, sourceUrl } = JSON.parse(event.body || '{}');
    if (!KINDS.has(kind) || !data || typeof data !== 'object' || Array.isArray(data)) return json(400, { ok: false });
    if (!data.email && !data.phone) return json(400, { ok: false, error: 'Add an email or phone number.' });

    // Blocked and bot submissions look successful so they cannot adapt.
    if (isBlocked(data, headers)) return json(200, { ok: true });

    const entry = { received_at: new Date().toISOString(), kind, sourceUrl: String(sourceUrl || '').slice(0, 300), ip: String(headers['x-forwarded-for'] || '').split(',')[0].trim(), data };
    await fs.mkdir(DATA, { recursive: true });
    await fs.appendFile(path.join(DATA, 'leads.jsonl'), JSON.stringify(entry) + '\n', { mode: 0o600 });
    try {
      await notify(kind, data, entry.sourceUrl);
    } catch (err) {
      console.error('lead notify failed', err); // saved on disk, so nothing is lost
    }
    return json(200, { ok: true });
  } catch (err) {
    console.error('lead-intake error', err);
    return json(500, { ok: false });
  }
};
