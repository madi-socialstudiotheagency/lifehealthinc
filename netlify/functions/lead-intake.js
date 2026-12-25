// Protected JSON intake for website lead, contact, quote, referral, and
// newsletter forms. Validates the same anti-spam layers as the application
// form POST, then emails Matthew. Never emails the visitor.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { clientIp, evaluateSubmission, stripGuardFields } from '../../server/anti-spam.mjs';

const FROM = 'LifeHealthInc <info@lifehealthinc.org>';
const TO = 'matthew@lifehealthinc.org';

const json = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  body: JSON.stringify(body),
});

const esc = (s) =>
  String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

async function saveLead(kind, data) {
  const dir = path.join(process.env.DATA_DIR || '/data', 'forms');
  await fs.mkdir(dir, { recursive: true });
  const entry = { form_name: kind, received_at: new Date().toISOString(), data };
  await fs.appendFile(path.join(dir, kind + '.jsonl'), JSON.stringify(entry) + '\n', { mode: 0o600 });
}

async function notifyMatthew(kind, data, sourceUrl) {
  if (!process.env.RESEND_API_KEY) {
    console.error('RESEND_API_KEY is not set');
    return;
  }
  const entries = Object.entries(data).filter(([, v]) => v !== '' && v != null && typeof v !== 'object');
  const who = data.name || data.fullName || [data.firstName, data.lastName].filter(Boolean).join(' ') || data.email || 'Website visitor';
  const label = kind === 'newsletter' || kind === 'Newsletter' ? 'Newsletter signup' : 'New website lead';
  const rows = entries
    .map(
      ([k, v]) =>
        '<tr><td style="padding:8px 12px;border-bottom:1px solid #e3e8f0;font-size:13px;color:#5b6b85;vertical-align:top;width:34%">' + esc(k) +
        '</td><td style="padding:8px 12px;border-bottom:1px solid #e3e8f0;font-size:14px;color:#0b1a33">' + esc(v) + '</td></tr>'
    )
    .join('');
  const html =
    '<div style="background:#f3f5f9;padding:24px 12px;font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Helvetica,Arial,sans-serif">' +
    '<table role="presentation" width="100%" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden">' +
    '<tr><td style="background:#081730;padding:20px 26px"><div style="color:#ffffff;font-size:18px;font-weight:800">' + label + '</div>' +
    '<div style="color:#9db4e0;font-size:12px;margin-top:2px">' + esc(sourceUrl || '') + '</div></td></tr>' +
    '<tr><td><table role="presentation" width="100%" style="border-collapse:collapse">' + rows + '</table></td></tr></table></div>';
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: FROM, to: [TO], subject: label + ': ' + who, html, text: entries.map(([k, v]) => k + ': ' + v).join('\n') }),
  });
  if (!res.ok) console.error('lead-intake notify failed', res.status, await res.text());
}

export const handler = async (event) => {
  try {
    if (event.httpMethod !== 'POST') return json(405, { error: 'POST only' });
    if ((event.body || '').length > 20000) return json(413, { error: 'too large' });
    const payload = JSON.parse(event.body || '{}');
    const data = payload.data && typeof payload.data === 'object' ? { ...payload.data, ...payload } : payload;
    const kind = String(payload.kind || data.type || 'lead').slice(0, 40);
    const ip = event.clientIp || clientIp(event.headers || {});
    const newsletter = kind === 'newsletter' || kind === 'Newsletter' || data.type === 'newsletter';
    const verdict = await evaluateSubmission(data, {
      ip,
      requireEmail: true,
      requirePhone: Boolean(data.phone) && !newsletter,
      requireState: Boolean(data.state),
    });
    if (verdict.action === 'drop') return json(200, { ok: true });
    if (verdict.action === 'reject') return json(400, verdict.body);

    const clean = stripGuardFields(data);
    delete clean.kind;
    await saveLead(newsletter ? 'newsletter' : 'lead', clean);
    await notifyMatthew(newsletter ? 'newsletter' : 'lead', clean, payload.sourceUrl || data.sourceUrl);
    return json(200, { ok: true });
  } catch (err) {
    console.error('lead-intake error', err);
    return json(500, { ok: false, error: 'failed' });
  }
};
