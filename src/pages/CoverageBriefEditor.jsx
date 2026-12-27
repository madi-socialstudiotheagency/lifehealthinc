import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CoverageBriefReader from '@/components/CoverageBriefReader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/components/ui/use-toast';
import {
  BODY_SIZES,
  COVERAGE_BRIEF_ISSUE_CATEGORIES,
  DEFAULT_COVERAGE_BRIEF_SETTINGS,
  FONT_PAIRINGS,
  coverageBriefAdmin,
  markdownToSections,
  sectionsToMarkdown,
} from '@/lib/coverageBrief';
import { BLUE, BRASS, HAIRLINE, NAVY, PAPER } from '@/lib/brand';

const emptyIssue = () => ({
  slug: '',
  issueNumber: 1,
  title: '',
  subtitle: '',
  publishedAt: new Date().toISOString().slice(0, 10),
  category: 'Medicare',
  readTime: '4 min read',
  status: 'draft',
  keyTakeaways: [],
  keyTakeawaysText: '',
  bodyMarkdown: '## Opening\n\nWrite today’s brief in plain English.',
  sections: [],
});

function Field({ id, label, children }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-[15px] font-semibold" style={{ color: NAVY }}>
        {label}
      </Label>
      {children}
    </div>
  );
}

export default function CoverageBriefEditor() {
  const [checking, setChecking] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [issues, setIssues] = useState([]);
  const [draftSettings, setDraftSettings] = useState(DEFAULT_COVERAGE_BRIEF_SETTINGS);
  const [selectedSlug, setSelectedSlug] = useState('');
  const [form, setForm] = useState(emptyIssue());
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const previewIssue = useMemo(() => ({
    ...form,
    keyTakeaways: String(form.keyTakeawaysText || '')
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean),
    sections: markdownToSections(form.bodyMarkdown),
  }), [form]);

  async function loadStudio() {
    const data = await coverageBriefAdmin('/api/coverage-brief/admin/issues');
    setIssues(data.issues || []);
    setDraftSettings(data.settings || DEFAULT_COVERAGE_BRIEF_SETTINGS);
    const first = (data.issues || [])[0];
    if (first) selectIssue(first);
  }

  function selectIssue(issue) {
    setSelectedSlug(issue.slug);
    setForm({
      ...issue,
      keyTakeawaysText: (issue.keyTakeaways || []).join('\n'),
      bodyMarkdown: issue.bodyMarkdown || sectionsToMarkdown(issue.sections),
    });
  }

  useEffect(() => {
    coverageBriefAdmin('/api/coverage-brief/admin/session')
      .then(async (session) => {
        setConfigured(session.configured !== false);
        setAuthenticated(Boolean(session.authenticated));
        if (session.authenticated) await loadStudio();
      })
      .catch((err) => {
        setConfigured(err.status !== 503);
        setAuthenticated(false);
        if (err.status === 503) setConfigured(false);
      })
      .finally(() => setChecking(false));
  }, []);

  async function handleLogin(e) {
    e.preventDefault();
    setLoginError('');
    try {
      await coverageBriefAdmin('/api/coverage-brief/admin/login', {
        method: 'POST',
        body: JSON.stringify({ password }),
      });
      setAuthenticated(true);
      setPassword('');
      await loadStudio();
    } catch (err) {
      setLoginError(err.message);
    }
  }

  async function handleLogout() {
    await coverageBriefAdmin('/api/coverage-brief/admin/logout', { method: 'POST' });
    setAuthenticated(false);
    setIssues([]);
  }

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function saveIssue(status) {
    setSaving(true);
    try {
      const payload = {
        ...form,
        status: status || form.status || 'draft',
        keyTakeaways: String(form.keyTakeawaysText || '')
          .split('\n')
          .map((item) => item.trim())
          .filter(Boolean),
        bodyMarkdown: form.bodyMarkdown,
      };
      const isNew = !selectedSlug;
      const data = isNew
        ? await coverageBriefAdmin('/api/coverage-brief/admin/issues', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
        : await coverageBriefAdmin(`/api/coverage-brief/admin/issues/${encodeURIComponent(selectedSlug)}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      toast({ title: payload.status === 'published' ? 'Published live' : 'Draft saved' });
      await loadStudio();
      selectIssue(data.issue);
    } catch (err) {
      toast({ title: 'Could not save', description: err.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  }

  async function deleteIssue() {
    if (!selectedSlug) return;
    if (!window.confirm('Delete this issue? This cannot be undone.')) return;
    setSaving(true);
    try {
      await coverageBriefAdmin(`/api/coverage-brief/admin/issues/${encodeURIComponent(selectedSlug)}`, {
        method: 'DELETE',
      });
      toast({ title: 'Issue deleted' });
      setSelectedSlug('');
      setForm(emptyIssue());
      await loadStudio();
    } catch (err) {
      toast({ title: 'Could not delete', description: err.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  }

  async function saveSettings() {
    setSaving(true);
    try {
      const data = await coverageBriefAdmin('/api/coverage-brief/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(draftSettings),
      });
      setDraftSettings(data.settings);
      toast({ title: 'Font settings saved' });
    } catch (err) {
      toast({ title: 'Could not save fonts', description: err.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  }

  if (checking) {
    return <div className="px-4 py-16" style={{ minHeight: '60vh', background: PAPER }} aria-busy="true" />;
  }

  if (!authenticated) {
    return (
      <div className="overflow-x-hidden px-4 py-16" style={{ background: PAPER }}>
        <div className="mx-auto max-w-md rounded-md border bg-white p-6 sm:p-8" style={{ borderColor: HAIRLINE }}>
          <p className="section-kicker">Private studio</p>
          <h1 className="mb-3 text-3xl font-medium" style={{ color: NAVY }}>
            Coverage Brief Editor
          </h1>
          <p className="mb-6 text-[17px] leading-[1.7]" style={{ color: NAVY }}>
            Sign in to draft, preview, and publish issues. This page is not listed in public navigation.
          </p>
          {!configured ? (
            <p className="rounded-md border p-4 text-[16px] leading-[1.7]" style={{ borderColor: HAIRLINE, color: NAVY }}>
              The editor is closed until a server password is configured.
            </p>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <Field id="coverage-brief-password" label="Editor password">
                <Input
                  id="coverage-brief-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </Field>
              {loginError && <p className="text-[15px] text-red-700">{loginError}</p>}
              <Button type="submit" className="w-full" style={{ background: BLUE, color: '#FFFFFF' }}>
                Sign in
              </Button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-x-hidden" style={{ background: PAPER }}>
      <div className="border-b bg-white" style={{ borderColor: HAIRLINE }}>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <p className="section-kicker">Private studio</p>
            <h1 className="text-3xl font-medium" style={{ color: NAVY }}>Coverage Brief Editor</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => setShowPreview((v) => !v)} className="lg:hidden">
              {showPreview ? 'Hide preview' : 'Show preview'}
            </Button>
            <Button type="button" variant="outline" onClick={handleLogout}>
              Sign Out
            </Button>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[240px_minmax(0,1fr)_minmax(0,1fr)]">
        <aside className="rounded-md border bg-white p-4" style={{ borderColor: HAIRLINE }}>
          <Button
            type="button"
            className="mb-4 w-full"
            style={{ background: BLUE, color: '#FFFFFF' }}
            onClick={() => {
              setSelectedSlug('');
              setForm(emptyIssue());
            }}
          >
            + New Issue
          </Button>
          <ul className="space-y-2">
            {issues.map((issue) => (
              <li key={issue.slug}>
                <button
                  type="button"
                  onClick={() => selectIssue(issue)}
                  className="flex min-h-[48px] w-full flex-col rounded-md border px-3 py-2 text-left"
                  style={{
                    borderColor: selectedSlug === issue.slug ? BLUE : HAIRLINE,
                    background: selectedSlug === issue.slug ? '#E8EFF6' : '#FFFFFF',
                  }}
                >
                  <span className="text-[15px] font-semibold" style={{ color: NAVY }}>{issue.title}</span>
                  <span
                    className="mt-1 inline-flex w-fit rounded-full px-2 py-0.5 text-[12px] font-semibold"
                    style={{
                      background: issue.status === 'published' ? '#E8EFF6' : '#F8F6F1',
                      color: NAVY,
                    }}
                  >
                    {issue.status === 'published' ? 'Published' : 'Draft'}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <section className={`space-y-6 ${showPreview ? 'hidden lg:block' : ''}`}>
          <div className="rounded-md border bg-white p-5" style={{ borderColor: HAIRLINE }}>
            <h2 className="mb-4 text-2xl font-medium" style={{ color: NAVY }}>Font and typography</h2>
            <div className="grid gap-3">
              {Object.values(FONT_PAIRINGS).map((pairing) => (
                <button
                  key={pairing.id}
                  type="button"
                  onClick={() => setDraftSettings((current) => ({ ...current, fontPairing: pairing.id }))}
                  className="min-h-[48px] rounded-md border px-4 py-3 text-left"
                  style={{
                    borderColor: draftSettings.fontPairing === pairing.id ? BLUE : HAIRLINE,
                    background: draftSettings.fontPairing === pairing.id ? '#E8EFF6' : '#FFFFFF',
                  }}
                >
                  <span className="block text-[16px] font-semibold" style={{ color: NAVY, fontFamily: pairing.heading }}>
                    {pairing.label}
                  </span>
                  <span className="text-[14px]" style={{ color: NAVY, fontFamily: pairing.body }}>{pairing.hint}</span>
                </button>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {BODY_SIZES.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setDraftSettings((current) => ({ ...current, bodySize: size }))}
                  className="inline-flex min-h-[48px] items-center rounded-md border px-4 text-[16px] font-semibold"
                  style={{
                    borderColor: Number(draftSettings.bodySize) === size ? BLUE : HAIRLINE,
                    background: Number(draftSettings.bodySize) === size ? BLUE : '#FFFFFF',
                    color: Number(draftSettings.bodySize) === size ? '#FFFFFF' : NAVY,
                  }}
                >
                  {size}px
                </button>
              ))}
            </div>
            <Button type="button" className="mt-4" onClick={saveSettings} disabled={saving} style={{ background: BLUE, color: '#FFFFFF' }}>
              Save Font Settings
            </Button>
          </div>

          <div className="rounded-md border bg-white p-5" style={{ borderColor: HAIRLINE, borderTop: `4px solid ${BRASS}` }}>
            <h2 className="mb-4 text-2xl font-medium" style={{ color: NAVY }}>Issue composer</h2>
            <div className="grid gap-4">
              <Field id="cb-title" label="Title">
                <Input id="cb-title" value={form.title} onChange={(e) => updateField('title', e.target.value)} />
              </Field>
              <Field id="cb-subtitle" label="Subtitle">
                <Input id="cb-subtitle" value={form.subtitle} onChange={(e) => updateField('subtitle', e.target.value)} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="cb-number" label="Issue #">
                  <Input id="cb-number" type="number" min="1" value={form.issueNumber} onChange={(e) => updateField('issueNumber', e.target.value)} />
                </Field>
                <Field id="cb-date" label="Publish Date (YYYY-MM-DD)">
                  <Input id="cb-date" value={form.publishedAt} onChange={(e) => updateField('publishedAt', e.target.value)} />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="cb-category" label="Category">
                  <select
                    id="cb-category"
                    className="flex h-12 min-h-[48px] w-full rounded-md border border-[#CBD5E1] bg-white px-3 text-base"
                    value={form.category}
                    onChange={(e) => updateField('category', e.target.value)}
                  >
                    {COVERAGE_BRIEF_ISSUE_CATEGORIES.map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </Field>
                <Field id="cb-read" label="Read Time">
                  <Input id="cb-read" value={form.readTime} onChange={(e) => updateField('readTime', e.target.value)} />
                </Field>
              </div>
              <Field id="cb-slug" label="URL slug">
                <Input id="cb-slug" value={form.slug} onChange={(e) => updateField('slug', e.target.value)} placeholder="2026-12-27-short-title" />
              </Field>
              <Field id="cb-takeaways" label="Key Takeaways (one per line)">
                <textarea
                  id="cb-takeaways"
                  className="min-h-[120px] w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-base"
                  value={form.keyTakeawaysText}
                  onChange={(e) => updateField('keyTakeawaysText', e.target.value)}
                />
              </Field>
              <Field id="cb-body" label="Body (use ## Section Heading lines)">
                <textarea
                  id="cb-body"
                  className="min-h-[280px] w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-base leading-[1.7]"
                  value={form.bodyMarkdown}
                  onChange={(e) => updateField('bodyMarkdown', e.target.value)}
                />
              </Field>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button type="button" variant="outline" disabled={saving} onClick={() => saveIssue('draft')}>
                Save Draft
              </Button>
              <Button type="button" disabled={saving} onClick={() => saveIssue('published')} style={{ background: BLUE, color: '#FFFFFF' }}>
                Publish Live
              </Button>
              {form.status === 'published' && (
                <Button type="button" variant="outline" disabled={saving} onClick={() => saveIssue('draft')}>
                  Unpublish
                </Button>
              )}
              {selectedSlug && (
                <Button type="button" variant="outline" disabled={saving} onClick={deleteIssue}>
                  Delete
                </Button>
              )}
            </div>
            {form.status === 'published' && form.slug && (
              <p className="mt-4 text-[15px]">
                Live URL:{' '}
                <Link to={`/coverage-brief/${form.slug}`} className="font-semibold underline" style={{ color: BLUE }}>
                  /coverage-brief/{form.slug}
                </Link>
              </p>
            )}
          </div>
        </section>

        <section className={`${showPreview ? '' : 'hidden lg:block'}`}>
          <div className="sticky top-24 overflow-hidden rounded-md border bg-white" style={{ borderColor: HAIRLINE }}>
            <p className="border-b px-4 py-3 text-[14px] font-semibold" style={{ borderColor: HAIRLINE, color: NAVY }}>
              Live preview
            </p>
            <div className="max-h-[80vh] overflow-y-auto">
              <CoverageBriefReader issue={previewIssue} settings={draftSettings} preview />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
