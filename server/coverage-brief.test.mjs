import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createServer } from './index.mjs';
import { resetCoverageBriefAuthState } from './coverage-brief.mjs';

async function withServer(env, run) {
  const dataDir = await mkdtemp(path.join(tmpdir(), 'lhi-coverage-brief-'));
  const previous = {
    DATA_DIR: process.env.DATA_DIR,
    COVERAGE_BRIEF_ADMIN_PASSWORD: process.env.COVERAGE_BRIEF_ADMIN_PASSWORD,
    LHI_LEADS_PASSWORD: process.env.LHI_LEADS_PASSWORD,
    NODE_ENV: process.env.NODE_ENV,
  };
  process.env.DATA_DIR = dataDir;
  process.env.NODE_ENV = 'test';
  delete process.env.COVERAGE_BRIEF_ADMIN_PASSWORD;
  delete process.env.LHI_LEADS_PASSWORD;
  Object.assign(process.env, env);
  resetCoverageBriefAuthState();
  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;
  try {
    await run({ base, dataDir });
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await rm(dataDir, { recursive: true, force: true });
    for (const [key, value] of Object.entries(previous)) {
      if (value == null) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

function cookieFrom(res) {
  const raw = res.headers.getSetCookie ? res.headers.getSetCookie() : [res.headers.get('set-cookie')];
  return raw.filter(Boolean).map((item) => item.split(';')[0]).join('; ');
}

describe('coverage brief admin auth', { concurrency: 1 }, () => {
  it('fails closed when no admin password is configured', async () => {
    await withServer({}, async ({ base }) => {
      const session = await fetch(base + '/api/coverage-brief/admin/session');
      assert.equal(session.status, 503);
      const login = await fetch(base + '/api/coverage-brief/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: 'anything' }),
      });
      assert.equal(login.status, 503);
      const issues = await fetch(base + '/api/coverage-brief/admin/issues');
      assert.equal(issues.status, 503);
    });
  });

  it('accepts LHI_LEADS_PASSWORD when the dedicated password is unset', async () => {
    await withServer({ LHI_LEADS_PASSWORD: 'leads-secret' }, async ({ base }) => {
      const login = await fetch(base + '/api/coverage-brief/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: 'leads-secret' }),
      });
      assert.equal(login.status, 200);
      const cookie = cookieFrom(login);
      assert.match(cookie, /lhi_cb_admin=/);
      assert.match(login.headers.get('set-cookie') || '', /HttpOnly/i);
      assert.match(login.headers.get('set-cookie') || '', /SameSite=Lax/i);
    });
  });

  it('rejects a wrong password and rate-limits repeated failures', async () => {
    await withServer({ COVERAGE_BRIEF_ADMIN_PASSWORD: 'correct-horse' }, async ({ base }) => {
      for (let i = 0; i < 8; i++) {
        const res = await fetch(base + '/api/coverage-brief/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '203.0.113.80' },
          body: JSON.stringify({ password: 'wrong' }),
        });
        assert.equal(res.status, 401);
      }
      const blocked = await fetch(base + '/api/coverage-brief/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '203.0.113.80' },
        body: JSON.stringify({ password: 'correct-horse' }),
      });
      assert.equal(blocked.status, 429);
    });
  });
});

describe('coverage brief store and visibility', { concurrency: 1 }, () => {
  let ctx;

  before(async () => {
    ctx = {};
    ctx.dataDir = await mkdtemp(path.join(tmpdir(), 'lhi-coverage-brief-main-'));
    process.env.DATA_DIR = ctx.dataDir;
    process.env.NODE_ENV = 'test';
    process.env.COVERAGE_BRIEF_ADMIN_PASSWORD = 'studio-secret';
    delete process.env.LHI_LEADS_PASSWORD;
    resetCoverageBriefAuthState();
    ctx.server = createServer();
    await new Promise((resolve) => ctx.server.listen(0, '127.0.0.1', resolve));
    ctx.base = `http://127.0.0.1:${ctx.server.address().port}`;
  });

  after(async () => {
    await new Promise((resolve) => ctx.server.close(resolve));
    await rm(ctx.dataDir, { recursive: true, force: true });
  });

  beforeEach(() => {
    resetCoverageBriefAuthState();
  });

  async function login() {
    const res = await fetch(ctx.base + '/api/coverage-brief/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'studio-secret' }),
    });
    assert.equal(res.status, 200);
    return cookieFrom(res);
  }

  it('seeds Issue #1 as a draft and hides it from the public API', async () => {
    const pub = await fetch(ctx.base + '/api/coverage-brief/public');
    assert.equal(pub.status, 200);
    const body = await pub.json();
    assert.equal(body.issues.length, 0);
    assert.equal(body.settings.fontPairing, 'editorial-classic');
    assert.equal(body.settings.bodySize, 18);

    const stored = JSON.parse(await readFile(path.join(ctx.dataDir, 'coverage-brief', 'issues.json'), 'utf8'));
    assert.equal(stored.issues[0].status, 'draft');
    assert.equal(stored.issues[0].slug, '2026-12-27-three-coverage-checks-before-january-1');
  });

  it('requires a session for admin issue reads', async () => {
    const res = await fetch(ctx.base + '/api/coverage-brief/admin/issues');
    assert.equal(res.status, 401);
  });

  it('publishes, edits, unpublishes, and deletes issues', async () => {
    const cookie = await login();
    const admin = await fetch(ctx.base + '/api/coverage-brief/admin/issues', { headers: { cookie } });
    assert.equal(admin.status, 200);
    const listed = await admin.json();
    assert.equal(listed.issues.length, 1);
    assert.equal(listed.issues[0].status, 'draft');

    const published = await fetch(ctx.base + '/api/coverage-brief/admin/issues/2026-12-27-three-coverage-checks-before-january-1', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify({ ...listed.issues[0], status: 'published' }),
    });
    assert.equal(published.status, 200);

    const pub = await (await fetch(ctx.base + '/api/coverage-brief/public')).json();
    assert.equal(pub.issues.length, 1);
    assert.equal(pub.issues[0].title, 'Three Coverage Checks Before January 1');

    const created = await fetch(ctx.base + '/api/coverage-brief/admin/issues', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify({
        title: 'A Second Brief',
        subtitle: 'A short draft.',
        slug: '2026-12-28-a-second-brief',
        issueNumber: 2,
        publishedAt: '2026-12-28',
        category: 'Health',
        readTime: '3 min read',
        status: 'draft',
        keyTakeaways: ['Keep the draft private until you publish.'],
        bodyMarkdown: '## Opening\n\nThis draft stays off the public hub.',
      }),
    });
    assert.equal(created.status, 201);

    const stillOne = await (await fetch(ctx.base + '/api/coverage-brief/public')).json();
    assert.equal(stillOne.issues.length, 1);

    const unpublished = await fetch(ctx.base + '/api/coverage-brief/admin/issues/2026-12-27-three-coverage-checks-before-january-1', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify({ ...listed.issues[0], status: 'draft' }),
    });
    assert.equal(unpublished.status, 200);
    const none = await (await fetch(ctx.base + '/api/coverage-brief/public')).json();
    assert.equal(none.issues.length, 0);

    const removed = await fetch(ctx.base + '/api/coverage-brief/admin/issues/2026-12-28-a-second-brief', {
      method: 'DELETE',
      headers: { cookie },
    });
    assert.equal(removed.status, 200);
  });

  it('persists typography settings', async () => {
    const cookie = await login();
    const saved = await fetch(ctx.base + '/api/coverage-brief/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify({ fontPairing: 'ultra-clear-senior', bodySize: 19 }),
    });
    assert.equal(saved.status, 200);
    const pub = await (await fetch(ctx.base + '/api/coverage-brief/public')).json();
    assert.equal(pub.settings.fontPairing, 'ultra-clear-senior');
    assert.equal(pub.settings.bodySize, 19);

    const disk = JSON.parse(await readFile(path.join(ctx.dataDir, 'coverage-brief', 'settings.json'), 'utf8'));
    assert.equal(disk.fontPairing, 'ultra-clear-senior');
    assert.equal(disk.bodySize, 19);
  });

  it('clears the session on logout', async () => {
    const cookie = await login();
    const logout = await fetch(ctx.base + '/api/coverage-brief/admin/logout', {
      method: 'POST',
      headers: { cookie },
    });
    assert.equal(logout.status, 200);
    const session = await fetch(ctx.base + '/api/coverage-brief/admin/session', {
      headers: { cookie: cookieFrom(logout) },
    });
    const body = await session.json();
    assert.equal(body.authenticated, false);
  });
});
