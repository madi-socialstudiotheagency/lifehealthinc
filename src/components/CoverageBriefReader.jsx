import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, Clock } from 'lucide-react';
import CoverageBriefContactStrip from '@/components/CoverageBriefContactStrip';
import CoverageBriefDisclaimer from '@/components/CoverageBriefDisclaimer';
import CoverageBriefSubscribe from '@/components/CoverageBriefSubscribe';
import { formatCoverageBriefDate, pairingFor } from '@/lib/coverageBrief';
import {
  EDUCATED_AGENT_HANDLE,
  EDUCATED_AGENT_INSTAGRAM,
  FL_LICENSE,
  MATTHEW_NAME,
  MATTHEW_TITLE,
} from '@/data/contact';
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

export default function CoverageBriefReader({
  issue,
  newer,
  older,
  settings,
  preview = false,
}) {
  const pairing = pairingFor(settings);
  const bodySize = Number(settings?.bodySize) || 18;

  if (!issue) {
    return (
      <div className="overflow-x-hidden px-4 py-16" style={{ background: PAPER }}>
        <div className="mx-auto max-w-[68ch]">
          {!preview && (
            <Link
              to="/coverage-brief"
              className="mb-6 inline-flex min-h-[48px] items-center gap-2 text-[16px] font-semibold"
              style={{ color: BLUE }}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              All Coverage Brief Issues
            </Link>
          )}
          <h1 className="mb-4 text-3xl font-medium" style={{ color: NAVY, fontFamily: pairing.heading }}>
            Issue not found
          </h1>
          <p className="leading-[1.7]" style={{ color: NAVY, fontFamily: pairing.body, fontSize: bodySize }}>
            That Coverage Brief issue is not in the archive. Return to the hub to read today’s issue.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-x-hidden" style={{ background: PAPER }}>
      <article className="mx-auto max-w-[68ch] px-4 py-10 sm:px-6 sm:py-14">
        {!preview && (
          <Link
            to="/coverage-brief"
            className="mb-8 inline-flex min-h-[48px] items-center gap-2 text-[16px] font-semibold"
            style={{ color: BLUE }}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All Coverage Brief Issues
          </Link>
        )}

        <p className="section-kicker">The Coverage Brief</p>
        <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[15px]" style={{ color: SLATE, fontFamily: pairing.body }}>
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

        <h1 className="text-4xl font-medium leading-tight sm:text-[2.75rem]" style={{ color: NAVY, fontFamily: pairing.heading }}>
          {issue.title}
        </h1>
        <p className="mt-4 leading-[1.7]" style={{ color: NAVY, fontFamily: pairing.body, fontSize: Math.max(bodySize + 2, 20) }}>
          {issue.subtitle}
        </p>

        <aside
          className="mt-8 rounded-md border bg-white p-5"
          style={{ borderColor: HAIRLINE, borderLeft: `4px solid ${BRASS}` }}
        >
          <h2 className="mb-3 text-2xl font-medium" style={{ color: NAVY, fontFamily: pairing.heading }}>
            Key Takeaways
          </h2>
          <ul className="space-y-3">
            {(issue.keyTakeaways || []).map((item) => (
              <li key={item} className="leading-[1.7]" style={{ color: NAVY, fontFamily: pairing.body, fontSize: bodySize }}>
                {item}
              </li>
            ))}
          </ul>
        </aside>

        <div className="mt-10 space-y-8">
          {(issue.sections || []).map((section) => (
            <section key={section.heading}>
              <h2 className="mb-3 text-[1.75rem] font-medium leading-tight" style={{ color: NAVY, fontFamily: pairing.heading }}>
                {section.heading}
              </h2>
              {(section.paragraphs || []).map((paragraph) => (
                <p
                  key={paragraph}
                  className="mb-4 leading-[1.7] last:mb-0"
                  style={{ color: NAVY, fontFamily: pairing.body, fontSize: bodySize }}
                >
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </div>

        <p className="mt-10 text-[16px] leading-[1.7]" style={{ color: NAVY, fontFamily: pairing.body }}>
          {MATTHEW_NAME} · {MATTHEW_TITLE} · NPN 20770864 · FL License {FL_LICENSE} ·{' '}
          <a
            href={EDUCATED_AGENT_INSTAGRAM}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold underline-offset-2 hover:underline"
            style={{ color: BLUE }}
          >
            {EDUCATED_AGENT_HANDLE}
          </a>
        </p>

        {!preview && (
          <>
            <div className="mt-8">
              <CoverageBriefContactStrip />
            </div>

            <nav className="mt-8 grid gap-3 sm:grid-cols-2" aria-label="Adjacent Coverage Brief issues">
              {older ? (
                <Link
                  to={`/coverage-brief/${older.slug}`}
                  className="flex min-h-[48px] flex-col rounded-md border bg-white p-4"
                  style={{ borderColor: HAIRLINE }}
                >
                  <span className="text-[14px] font-semibold" style={{ color: SLATE }}>Previous issue</span>
                  <span className="mt-1 text-[16px] font-semibold" style={{ color: NAVY }}>{older.title}</span>
                </Link>
              ) : (
                <div className="hidden sm:block" />
              )}
              {newer ? (
                <Link
                  to={`/coverage-brief/${newer.slug}`}
                  className="flex min-h-[48px] flex-col rounded-md border bg-white p-4 sm:items-end sm:text-right"
                  style={{ borderColor: HAIRLINE }}
                >
                  <span className="inline-flex items-center gap-1 text-[14px] font-semibold" style={{ color: SLATE }}>
                    Next issue
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="mt-1 text-[16px] font-semibold" style={{ color: NAVY }}>{newer.title}</span>
                </Link>
              ) : null}
            </nav>

            <div className="mt-10">
              <CoverageBriefSubscribe />
            </div>
          </>
        )}

        <div className="mt-8">
          <CoverageBriefDisclaimer />
        </div>
      </article>
    </div>
  );
}
