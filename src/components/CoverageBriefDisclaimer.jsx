import { COVERAGE_BRIEF_DISCLAIMER } from '@/data/coverageBriefIssues';
import { SLATE } from '@/lib/brand';

export default function CoverageBriefDisclaimer({ className = '' }) {
  return (
    <p
      className={`text-[15px] leading-relaxed ${className}`}
      style={{ color: SLATE }}
    >
      {COVERAGE_BRIEF_DISCLAIMER}
    </p>
  );
}
