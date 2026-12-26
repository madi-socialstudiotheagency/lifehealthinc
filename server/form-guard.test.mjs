import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createServer } from './index.mjs';
import { resetAntiSpamState } from './anti-spam.mjs';

const emails = [];
const originalFetch = globalThis.fetch;

function encode(obj) {
  return Object.keys(obj).map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(obj[k] ?? '')).join('&');
}

async function readLeads(file) {
  try {
    return await readFile(file, 'utf8');
  } catch {
    return '';
  }
}

describe('protected form endpoints', () => {
  let server;
  let base;
  let dataDir;

  before(async () => {
    dataDir = await mkdtemp(path.join(tmpdir(), 'lhi-form-guard-'));
    process.env.DATA_DIR = dataDir;
    process.env.FORM_CHALLENGE_SECRET = 'integration-secret';
    process.env.FORM_MIN_FILL_MS = '0';
    process.env.RESEND_API_KEY = 're_test_key';
    process.env.APPROVAL_SECRET = 'approval-secret';
    process.env.FORM_RATE_IP_MAX = '8';
    process.env.FORM_RATE_GLOBAL_MAX = '40';
    globalThis.fetch = async (url, opts) => {
      if (String(url).includes('api.resend.com')) {
        emails.push(JSON.parse(opts.body));
        return { ok: true, status: 200, text: async () => 'ok', json: async () => ({}) };
      }
      return originalFetch(url, opts);
    };
    server = createServer();
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    base = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    globalThis.fetch = originalFetch;
    await new Promise((resolve) => server.close(resolve));
    await rm(dataDir, { recursive: true, force: true });
  });

  beforeEach(() => {
    emails.length = 0;
    resetAntiSpamState();
    process.env.FORM_MIN_FILL_MS = '0';
    process.env.FORM_RATE_IP_MAX = '8';
    process.env.FORM_RATE_GLOBAL_MAX = '40';
  });

  async function token() {
    const res = await originalFetch(base + '/.netlify/functions/form-token');
    assert.equal(res.status, 200);
    return (await res.json()).token;
  }

  async function postIntake(fields, ip = '203.0.113.40') {
    const res = await originalFetch(base + '/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'X-Forwarded-For': ip,
      },
      body: encode({ 'form-name': 'lhi-intake', ...fields }),
    });
    await new Promise((r) => setTimeout(r, 40));
    return res;
  }

  const human = {
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    phone: '9545430853',
    state: 'FL',
    reference: 'LHI-TEST01',
    formTitle: 'Term life',
    details: 'Please prepare a term life application.',
    statusKey: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  };

  it('accepts a valid human application and sends the expected emails', async () => {
    const res = await postIntake({ ...human, formToken: await token() });
    assert.equal(res.status, 200);
    const saved = await readLeads(path.join(dataDir, 'forms', 'lhi-intake.jsonl'));
    assert.match(saved, /jane\.smith@example.com/);
    assert.equal(emails.length, 2);
    assert.match(emails[0].subject, /New application: Jane Smith/);
    assert.match(emails[1].subject, /Your application is being prepared/);
  });

  it('blocks the exact RobertNox spam payload and sends zero emails', async () => {
    const res = await postIntake({
      name: 'RobertNox',
      email: 'MICHAELEHUBERT@CHARTER.NET',
      phone: '545437541',
      state: 'United',
      details: 'Hello i am wrote about the prices',
      reference: 'google',
      formToken: await token(),
    }, '203.0.113.41');
    assert.equal(res.status, 200);
    assert.equal(emails.length, 0);
    const saved = await readLeads(path.join(dataDir, 'forms', 'lhi-intake.jsonl'));
    assert.equal(saved.includes('RobertNox'), false);
  });

  it('blocks a filled honeypot with zero emails', async () => {
    const res = await postIntake({ ...human, formToken: await token(), 'bot-field': 'Acme Corp' }, '203.0.113.42');
    assert.equal(res.status, 200);
    assert.equal(emails.length, 0);
  });

  it('blocks a missing challenge token with zero emails', async () => {
    const res = await postIntake({ ...human }, '203.0.113.43');
    assert.equal(res.status, 200);
    assert.equal(emails.length, 0);
  });

  it('blocks an invalid challenge token with zero emails', async () => {
    const res = await postIntake({ ...human, formToken: 'v1.1.bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb.tampered' }, '203.0.113.44');
    assert.equal(res.status, 200);
    assert.equal(emails.length, 0);
  });

  it('blocks a too-fast challenge token with zero emails', async () => {
    process.env.FORM_MIN_FILL_MS = '3000';
    const res = await postIntake({ ...human, formToken: await token() }, '203.0.113.45');
    assert.equal(res.status, 200);
    assert.equal(emails.length, 0);
  });

  it('returns 400 for an invalid 9-digit phone and sends zero emails', async () => {
    const res = await postIntake({ ...human, phone: '545437541', formToken: await token() }, '203.0.113.46');
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.match(body.error, /phone/i);
    assert.equal(emails.length, 0);
  });

  it('returns 400 for a repeating phone and sends zero emails', async () => {
    const res = await postIntake({ ...human, phone: '1111111111', formToken: await token() }, '203.0.113.47');
    assert.equal(res.status, 400);
    assert.equal(emails.length, 0);
  });

  it('returns 400 for an invalid state and sends zero emails', async () => {
    const res = await postIntake({ ...human, state: 'United', formToken: await token() }, '203.0.113.48');
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.match(body.error, /state/i);
    assert.equal(emails.length, 0);
  });

  it('blocks submissions after the IP rate limit and sends zero emails', async () => {
    process.env.FORM_RATE_IP_MAX = '1';
    process.env.FORM_RATE_GLOBAL_MAX = '100';
    const first = await postIntake({ ...human, email: 'first.human@example.com', formToken: await token() }, '198.51.100.77');
    assert.equal(first.status, 200);
    emails.length = 0;
    const second = await postIntake({ ...human, email: 'second.human@example.com', formToken: await token() }, '198.51.100.77');
    assert.equal(second.status, 200);
    assert.equal(emails.length, 0);
  });

  it('protects JSON lead-intake the same way', async () => {
    const spam = await originalFetch(base + '/.netlify/functions/lead-intake', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '203.0.113.49' },
      body: JSON.stringify({
        kind: 'contact',
        name: 'RobertNox',
        email: 'MICHAELEHUBERT@CHARTER.NET',
        phone: '545437541',
        state: 'United',
        message: 'Hello wrote about your the price for reseller',
        formToken: await token(),
      }),
    });
    assert.equal(spam.status, 200);
    assert.equal(emails.length, 0);

    const ok = await originalFetch(base + '/.netlify/functions/lead-intake', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '203.0.113.50' },
      body: JSON.stringify({
        kind: 'contact',
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane.lead@example.com',
        phone: '9545430853',
        state: 'FL',
        message: 'Please call me about Medicare.',
        formToken: await token(),
      }),
    });
    assert.equal(ok.status, 200);
    assert.equal(emails.length, 1);
    assert.match(emails[0].subject, /New website lead/);
  });
});
