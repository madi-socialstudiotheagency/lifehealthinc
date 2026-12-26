import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateSubmission,
  isValidEmail,
  isValidUsPhone,
  isValidUsState,
  issueFormToken,
  looksLikeSpam,
  resetAntiSpamState,
} from './anti-spam.mjs';

process.env.FORM_CHALLENGE_SECRET = 'test-secret-anti-spam';
process.env.FORM_MIN_FILL_MS = '0';
process.env.DATA_DIR = '/tmp/lhi-anti-spam-unit';

const human = {
  name: 'Jane Smith',
  email: 'jane.smith@example.com',
  phone: '9545430853',
  state: 'FL',
  message: 'I would like a term life quote for my family.',
};

describe('field validators', () => {
  it('accepts a real US phone, email, and state', () => {
    assert.equal(isValidUsPhone('(954) 543-0853'), true);
    assert.equal(isValidEmail('jane.smith@example.com'), true);
    assert.equal(isValidUsState('Florida'), true);
    assert.equal(isValidUsState('DC'), true);
  });

  it('rejects 9-digit, repeating, and invalid NANP phones', () => {
    assert.equal(isValidUsPhone('545437541'), false);
    assert.equal(isValidUsPhone('111137111'), false);
    assert.equal(isValidUsPhone('1111111111'), false);
    assert.equal(isValidUsPhone('1234567890'), false);
    assert.equal(isValidUsPhone('0545430853'), false);
  });

  it('rejects United and other non-states', () => {
    assert.equal(isValidUsState('United'), false);
    assert.equal(isValidUsState('XX'), false);
  });

  it('flags the observed RobertNox spam payload', () => {
    assert.equal(looksLikeSpam({
      name: 'RobertNox',
      email: 'MICHAELEHUBERT@CHARTER.NET',
      phone: '545437541',
      state: 'United',
      details: 'Hello i am wrote about the prices',
    }), true);
    assert.equal(looksLikeSpam({
      name: 'RobertNox',
      details: 'Hello wrote about your the price for reseller',
    }), true);
  });
});

describe('evaluateSubmission', () => {
  beforeEach(() => {
    resetAntiSpamState();
    process.env.FORM_MIN_FILL_MS = '0';
    process.env.FORM_RATE_IP_MAX = '8';
    process.env.FORM_RATE_GLOBAL_MAX = '40';
  });

  it('allows a valid human submission', async () => {
    const { token } = await issueFormToken();
    const verdict = await evaluateSubmission({ ...human, formToken: token }, { ip: '203.0.113.10', requirePhone: true, requireState: true });
    assert.equal(verdict.action, 'allow');
  });

  it('silently drops a filled honeypot', async () => {
    const { token } = await issueFormToken();
    const verdict = await evaluateSubmission({ ...human, formToken: token, 'bot-field': 'http://spam.test' }, { ip: '203.0.113.11' });
    assert.equal(verdict.action, 'drop');
    assert.equal(verdict.reason, 'honeypot');
  });

  it('silently drops a missing or tampered token', async () => {
    const missing = await evaluateSubmission({ ...human }, { ip: '203.0.113.12' });
    assert.equal(missing.action, 'drop');
    const tampered = await evaluateSubmission({ ...human, formToken: 'v1.1.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.nope' }, { ip: '203.0.113.12' });
    assert.equal(tampered.action, 'drop');
  });

  it('silently drops a too-fast token', async () => {
    process.env.FORM_MIN_FILL_MS = '3000';
    const { token } = await issueFormToken();
    const verdict = await evaluateSubmission({ ...human, formToken: token }, { ip: '203.0.113.13' });
    assert.equal(verdict.action, 'drop');
    assert.equal(verdict.reason, 'too-fast');
  });

  it('returns 400 for a mistyped phone or state from a human', async () => {
    const { token } = await issueFormToken();
    const phone = await evaluateSubmission({ ...human, phone: '545437541', formToken: token }, { ip: '203.0.113.14', requirePhone: true });
    assert.equal(phone.action, 'reject');
    const { token: token2 } = await issueFormToken();
    const state = await evaluateSubmission({ ...human, state: 'United', formToken: token2 }, { ip: '203.0.113.15', requireState: true });
    assert.equal(state.action, 'reject');
  });

  it('silently drops the exact spam payload', async () => {
    const { token } = await issueFormToken();
    const verdict = await evaluateSubmission({
      name: 'RobertNox',
      email: 'MICHAELEHUBERT@CHARTER.NET',
      phone: '545437541',
      state: 'United',
      details: 'Hello i am wrote about the prices',
      reference: 'google',
      formToken: token,
    }, { ip: '203.0.113.16', requirePhone: true, requireState: true });
    assert.equal(verdict.action, 'drop');
  });

  it('silently drops when the IP rate limit is exceeded', async () => {
    process.env.FORM_RATE_IP_MAX = '2';
    process.env.FORM_RATE_GLOBAL_MAX = '100';
    for (let i = 0; i < 2; i++) {
      const { token } = await issueFormToken();
      const ok = await evaluateSubmission({ ...human, email: `jane${i}@example.com`, formToken: token }, { ip: '198.51.100.9', requirePhone: true });
      assert.equal(ok.action, 'allow');
    }
    const { token } = await issueFormToken();
    const blocked = await evaluateSubmission({ ...human, email: 'jane-limit@example.com', formToken: token }, { ip: '198.51.100.9', requirePhone: true });
    assert.equal(blocked.action, 'drop');
    assert.match(blocked.reason, /^rate-/);
  });
});
