import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Clock } from 'lucide-react';
import CoverageBriefDisclaimer from '@/components/CoverageBriefDisclaimer';
import CoverageBriefSubscribe from '@/components/CoverageBriefSubscribe';
import {
  COVERAGE_BRIEF_CATEGORIES,
  DEFAULT_COVERAGE_BRIEF_SETTINGS,
  fetchPublicCoverageBrief,
  formatCoverageBriefDate,
  pairingFor,
} from '@/lib/coverageBrief';
import { BLUE, BRASS, HAIRLINE, NAVY, PAPER, SLATE, TINT } from '@/lib/brand';

function CategoryPill({ category }) {
  return (
    <span
      className="inline-flex min-h-[32px] items-center rounded-full px-3 py-1 text-[13px] font-semibold"
      style={{ background: TINT, color: NAVY }}
    >
      {category}
    </span>
  );
}

function IssueMeta({ issue, pairing }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[15px]" style={{ color: SLATE, fontFamily: pairing.body }}>
      <span className="font-semibold" style={{ color: NAVY }}>
        Issue #{issue.issueNumber}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Calendar className="h-4 w-4" aria-hidden="true" />
        {formatCoverageBriefDate(issue.publishedAt)}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Clock className="h-4 w-4" aria-hidden="true" />
        {issue.readTime}
      </span>
      <CategoryPill category={issue.category} />
    </div>
  );
}

export default function CoverageBrief() {
  const [issues, setIssues] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_COVERAGE_BRIEF_SETTINGS);
  const [loaded, setLoaded] = useState(false);
  const [category, setCategory] = useState('All');
  const pairing = pairingFor(settings);
  const bodySize = Number(settings.bodySize) || 18;

  useEffect(() => {
    let cancelled = false;
    fetchPublicCoverageBrief()
      .then((data) => {
        if (cancelled) return;
        setIssues(data.issues);
        setSettings(data.settings);
      })
      .catch(() => {
        if (cancelled) return;
        setIssues([]);
        setSettings(DEFAULT_COVERAGE_BRIEF_SETTINGS);
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const latest = issues[0] || null;
  const filtered = useMemo(
    () => (category === 'All' ? issues : issues.filter((issue) => issue.category === category)),
    [category, issues],
  );

  return (
    <div className="overflow-x-hidden" style={{ background: PAPER }}>
      <section className="px-4 py-12 sm:px-6 sm:py-16" style={{ background: NAVY }}>
        <div className="mx-auto max-w-3xl text-center">
          <p className="section-kicker section-kicker-on-navy">Daily newsletter</p>
          <h1 className="mb-4 text-4xl font-medium leading-tight text-white sm:text-5xl" style={{ fontFamily: pairing.heading }}>
            The Coverage Brief
          </h1>
          <p className="mx-auto max-w-2xl leading-[1.7] text-[#F8F6F1]" style={{ fontFamily: pairing.body, fontSize: bodySize }}>
            Plain-English daily guidance on life, health, Medicare, and retirement coverage from Matthew Anderson.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        {!loaded ? (
          <p className="mb-12 text-[18px] leading-[1.7]" style={{ color: NAVY }}>Loading today’s brief…</p>
        ) : !latest ? (
          <article
            className="mb-12 rounded-md border bg-white p-5 sm:p-8"
            style={{ borderColor: HAIRLINE, borderTop: `4px solid ${BRASS}` }}
          >
            <p className="section-kicker">Coming soon</p>
            <h2 className="text-3xl font-medium leading-tight sm:text-4xl" style={{ color: NAVY, fontFamily: pairing.heading }}>
              Subscribe for Issue #1
            </h2>
            <p className="mt-4 max-w-[68ch] leading-[1.7]" style={{ color: NAVY, fontFamily: pairing.body, fontSize: bodySize }}>
              The first Coverage Brief is being prepared. Subscribe below and Matthew will send it as soon as it is published.
            </p>
          </article>
        ) : (
          <article
            className="mb-12 rounded-md border bg-white p-5 sm:p-8"
            style={{ borderColor: HAIRLINE, borderTop: `4px solid ${BRASS}` }}
          >
            <p className="section-kicker">Today’s issue</p>
            <IssueMeta issue={latest} pairing={pairing} />
            <h2 className="mt-4 text-3xl font-medium leading-tight sm:text-4xl" style={{ color: NAVY, fontFamily: pairing.heading }}>
              {latest.title}
            </h2>
            <p className="mt-4 max-w-[68ch] leading-[1.7]" style={{ color: NAVY, fontFamily: pairing.body, fontSize: bodySize }}>
              {latest.subtitle}
            </p>
            <Link
              to={`/coverage-brief/${latest.slug}`}
              className="btn-brand mt-6 w-full sm:w-auto"
            >
              Read Today’s Issue
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </article>
        )}

        {latest && (
          <section className="mb-12" aria-labelledby="coverage-brief-archive-heading">
            <h2
              id="coverage-brief-archive-heading"
              className="mb-3 text-3xl font-medium"
              style={{ color: NAVY, fontFamily: pairing.heading }}
            >
              Daily archive
            </h2>
            <p className="mb-6 max-w-[68ch] leading-[1.7]" style={{ color: NAVY, fontFamily: pairing.body, fontSize: bodySize }}>
              Browse earlier issues by topic. Tap a category to narrow the list.
            </p>

            <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter issues by category">
              {COVERAGE_BRIEF_CATEGORIES.map((item) => {
                const active = category === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCategory(item)}
                    aria-pressed={active}
                    className="inline-flex min-h-[48px] items-center rounded-md px-4 text-[16px] font-semibold"
                    style={
                      active
                        ? { background: BLUE, color: '#FFFFFF', border: `1px solid ${BLUE}` }
                        : { background: '#FFFFFF', color: NAVY, border: `1px solid ${HAIRLINE}` }
                    }
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            {filtered.length === 0 ? (
              <p className="rounded-md border bg-white p-5 leading-[1.7]" style={{ borderColor: HAIRLINE, color: NAVY, fontSize: bodySize }}>
                No issues in this category yet. Check back soon, or choose All to see every brief.
              </p>
            ) : (
              <ul className="grid gap-4 md:grid-cols-2">
                {filtered.map((issue) => (
                  <li key={issue.slug}>
                    <Link
                      to={`/coverage-brief/${issue.slug}`}
                      className="flex h-full min-h-[48px] flex-col rounded-md border bg-white p-5 transition-colors hover:bg-[#E8EFF6]"
                      style={{ borderColor: HAIRLINE }}
                    >
                      <IssueMeta issue={issue} pairing={pairing} />
                      <h3 className="mt-3 text-2xl font-medium leading-snug" style={{ color: NAVY, fontFamily: pairing.heading }}>
                        {issue.title}
                      </h3>
                      <p className="mt-3 flex-grow leading-[1.7]" style={{ color: SLATE, fontFamily: pairing.body, fontSize: bodySize }}>
                        {issue.subtitle}
                      </p>
                      <span className="mt-4 inline-flex min-h-[48px] items-center gap-2 text-[16px] font-semibold" style={{ color: BLUE }}>
                        Read this issue
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <div className="mb-8">
          <CoverageBriefSubscribe />
        </div>

        <CoverageBriefDisclaimer />
      </div>
    </div>
  );
}
