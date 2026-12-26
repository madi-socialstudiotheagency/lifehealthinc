import { Instagram } from 'lucide-react';
import { EDUCATED_AGENT_HANDLE, EDUCATED_AGENT_INSTAGRAM } from '@/data/contact';
import { BLUE, NAVY } from '@/lib/brand';

export default function EducatedAgentHandle({ tone = 'light', showSite = false, className = '' }) {
  const color = tone === 'dark' ? 'rgba(255,255,255,0.78)' : BLUE;
  const siteColor = tone === 'dark' ? 'rgba(255,255,255,0.62)' : NAVY;

  return (
    <span className={`inline-flex max-w-full flex-wrap items-center gap-x-1.5 gap-y-1 text-[12px] font-semibold ${className}`}>
      {showSite && (
        <>
          <a href="https://lifehealthinc.org" className="hover:underline underline-offset-2" style={{ color: siteColor }}>
            lifehealthinc.org
          </a>
          <span aria-hidden="true" style={{ color: siteColor }}>·</span>
        </>
      )}
      <a
        href={EDUCATED_AGENT_INSTAGRAM}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 hover:underline underline-offset-2"
        style={{ color }}
        aria-label="Your Educated Insurance Agent on Instagram"
      >
        <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
        {EDUCATED_AGENT_HANDLE}
      </a>
    </span>
  );
}
