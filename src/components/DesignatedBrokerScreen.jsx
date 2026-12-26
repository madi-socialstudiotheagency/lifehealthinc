import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Mail, MessageSquare, Phone, ShieldCheck, X } from 'lucide-react';
import {
  BOOKING_URL,
  MATTHEW_EMAIL,
  MATTHEW_NAME,
  PHONE_DISPLAY,
  PHONE_SMS,
  PHONE_TEL,
  VCARD_FILENAME,
  VCARD_PATH,
} from '@/data/contact';
import EducatedAgentHandle from '@/components/EducatedAgentHandle';
import { BLUE, BRASS, HAIRLINE, NAVY, PAPER, PORTRAIT, SLATE } from '@/lib/brand';

const STEPS = [
  { id: 'inquiry', label: 'Inquiry' },
  { id: 'designated', label: 'Designated' },
  { id: 'coverage', label: 'Coverage' },
];

const COVERAGE = ['Life', 'Health', 'Medicare', 'Annuities'];

const SCAN_COPY = [
  'Searching appointed carriers & plans',
  'Comparing plan options…',
  'Designated · Matthew Anderson',
];

const RADAR_NODES = [
  { label: 'Life', x: 200, y: 72 },
  { label: 'Health', x: 322, y: 200 },
  { label: 'Medicare', x: 200, y: 328 },
  { label: 'Annuities', x: 78, y: 200 },
];

export function DesignatedStatusPill({ className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-semibold tracking-[0.04em] ${className}`}
      style={{ background: 'rgba(12,35,64,0.92)', color: '#FFFFFF', border: `1px solid ${BRASS}` }}
    >
      <span className="designated-live-dot" aria-hidden="true" />
      Designated · Direct Broker
    </span>
  );
}

function BrokerRadar({ compact = false }) {
  const [copyIndex, setCopyIndex] = useState(0);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return undefined;
    const timer = window.setInterval(() => {
      setCopyIndex((current) => (current + 1) % SCAN_COPY.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div
      className={`relative flex flex-col ${compact ? '' : 'lg:h-full'}`}
      style={{ background: '#F3F0E8' }}
    >
      <div className="px-5 pt-4 sm:px-6 sm:pt-5">
        <span
          className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-[0.03em]"
          style={{ background: '#FFFFFF', color: NAVY, border: `1px solid ${BRASS}` }}
        >
          <span className="designated-live-dot" aria-hidden="true" />
          Designated · Broker Match
        </span>
        <p
          className={`mt-4 font-display font-medium leading-snug ${compact ? 'text-[1.35rem]' : 'text-[1.55rem] lg:text-[1.85rem]'}`}
          style={{ color: NAVY }}
        >
          Insurance shouldn’t feel like learning a new language.
        </p>
      </div>

      <div className="relative flex flex-1 items-center justify-center px-4 py-3">
        <svg
          className={`designated-radar ${compact ? 'h-[176px] w-[176px]' : 'h-[220px] w-[220px] lg:h-[300px] lg:w-[300px]'}`}
          viewBox="0 0 400 400"
          role="img"
          aria-label="Searching appointed carriers and plans across Life, Health, Medicare, and Annuities"
        >
          <circle cx="200" cy="200" r="168" fill="none" stroke="rgba(12,35,64,0.12)" strokeWidth="1.2" />
          <circle cx="200" cy="200" r="124" fill="none" stroke="#B8965A" strokeWidth="1" opacity="0.55" />
          <circle cx="200" cy="200" r="80" fill="none" stroke="rgba(12,35,64,0.16)" strokeWidth="1.2" />
          <circle className="designated-radar-halo" cx="200" cy="200" r="54" fill="none" stroke="#B8965A" strokeWidth="1.2" />

          {RADAR_NODES.map((node) => (
            <line
              key={`line-${node.label}`}
              x1="200"
              y1="200"
              x2={node.x}
              y2={node.y}
              stroke="#B8965A"
              strokeWidth="0.8"
              opacity="0.4"
            />
          ))}

          <g className="designated-radar-sweep">
            <path d="M200 200 L200 36 A164 164 0 0 1 318 92 Z" fill="url(#designated-sweep-fill)" opacity="0.7" />
          </g>

          <defs>
            <linearGradient id="designated-sweep-fill" x1="200" y1="200" x2="280" y2="60" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0F4C81" stopOpacity="0" />
              <stop offset="100%" stopColor="#B8965A" stopOpacity="0.22" />
            </linearGradient>
          </defs>

          {RADAR_NODES.map((node) => (
            <g key={node.label}>
              <circle cx={node.x} cy={node.y} r="5" fill="#FFFFFF" stroke="#B8965A" strokeWidth="1.4" />
              <text
                x={node.x}
                y={node.y + (node.y < 200 ? -12 : node.y > 200 ? 18 : 0)}
                dx={node.x > 200 ? 12 : node.x < 200 ? -12 : 0}
                textAnchor={node.x > 200 ? 'start' : node.x < 200 ? 'end' : 'middle'}
                fill="#0C2340"
                fontSize="13"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontWeight="600"
              >
                {node.label}
              </text>
            </g>
          ))}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="designated-radar-core relative inline-flex h-14 w-14 items-center justify-center rounded-full bg-white lg:h-16 lg:w-16" style={{ border: `1px solid ${BRASS}` }}>
            <img src="/brand/lhi-shield-192.png" alt="" className="h-8 w-auto lg:h-9" />
          </span>
        </div>
      </div>

      <div className={`px-5 ${compact ? 'pb-7' : 'pb-8 lg:pb-6'}`}>
        <div className="designated-scan-track mb-2 h-[2px] overflow-hidden rounded-full" style={{ background: HAIRLINE }}>
          <span className="designated-scan-bar block h-full w-1/3 rounded-full" style={{ background: `linear-gradient(90deg, transparent, ${BRASS}, transparent)` }} />
        </div>
        <p className="text-center text-[12px] font-semibold tracking-[0.02em]" style={{ color: SLATE }} aria-live="polite">
          {SCAN_COPY[copyIndex]}
        </p>
      </div>
    </div>
  );
}

function ProgressTrack() {
  return (
    <div>
      <div className="relative h-[3px] rounded-full" style={{ background: HAIRLINE }}>
        <div className="absolute inset-y-0 left-0 w-2/3 rounded-full" style={{ background: `linear-gradient(90deg, ${NAVY}, ${BRASS})` }} />
        <span className="absolute top-1/2 left-0 h-2.5 w-2.5 -translate-y-1/2 rounded-full" style={{ background: NAVY }} />
        <span className="absolute top-1/2 left-2/3 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: BRASS }} />
        <span className="absolute top-1/2 right-0 h-2.5 w-2.5 -translate-y-1/2 rounded-full border bg-white" style={{ borderColor: HAIRLINE }} />
      </div>
      <ol className="mt-2.5 flex items-center justify-between text-[11px] font-semibold tracking-[0.02em]" aria-label="Broker match progress">
        {STEPS.map((step, index) => (
          <li key={step.id} style={{ color: index < 2 ? NAVY : SLATE }}>
            {step.label}
          </li>
        ))}
      </ol>
    </div>
  );
}

function ActionDock() {
  const actions = [
    { href: PHONE_TEL, label: 'Call', Icon: Phone },
    { href: PHONE_SMS, label: 'Text', Icon: MessageSquare },
    { href: `mailto:${MATTHEW_EMAIL}`, label: 'Email', Icon: Mail },
    { href: VCARD_PATH, label: 'Save', Icon: Download, download: VCARD_FILENAME },
  ];

  return (
    <div className="grid grid-cols-4 gap-2">
      {actions.map(({ href, label, Icon, download }) => (
        <a
          key={label}
          href={href}
          {...(download ? { download } : {})}
          className="flex flex-col items-center gap-1.5"
        >
          <span
            className="inline-flex h-11 w-11 items-center justify-center rounded-full sm:h-12 sm:w-12"
            style={{ background: PAPER, color: NAVY, border: `1px solid ${HAIRLINE}` }}
          >
            <Icon className="h-[18px] w-[18px]" />
          </span>
          <span className="text-[11px] font-semibold" style={{ color: NAVY }}>{label}</span>
        </a>
      ))}
    </div>
  );
}

function MatchSheet({ compact = false }) {
  return (
    <div className={`relative bg-white ${compact ? 'rounded-t-[28px] px-5 pb-4 pt-2.5' : 'px-6 pb-7 pt-5 lg:px-7 lg:py-7'}`}>
      {compact && (
        <div className="mx-auto mb-3 h-1 w-10 rounded-full" style={{ background: HAIRLINE }} aria-hidden="true" />
      )}

      <div className="flex items-start justify-between gap-3">
        <h1 id="designated-broker-title" className="font-display text-[2rem] font-medium leading-none" style={{ color: NAVY }}>
          Designated
        </h1>
        <span
          className="mt-1 inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase"
          style={{ background: NAVY, color: '#FFFFFF' }}
        >
          NPN 20770864
        </span>
      </div>
      <p className="mt-2 text-[12px] leading-snug sm:text-[13px]" style={{ color: SLATE }}>
        Matched directly with your licensed broker —
        <br className="lg:hidden" />
        never a call center.
      </p>

      <div className="mt-4">
        <ProgressTrack />
      </div>

      <div className="mt-4 flex items-center gap-3.5">
        <div className="relative flex-shrink-0">
          <img
            src={PORTRAIT}
            alt="Matthew Anderson, Founder and Licensed Broker"
            className="h-[68px] w-[68px] rounded-full object-cover object-top"
            style={{ boxShadow: `0 0 0 2px #FFFFFF, 0 0 0 3.5px ${BRASS}` }}
          />
          <span
            className="absolute -bottom-0.5 -right-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full"
            style={{ background: NAVY, color: BRASS, border: '2px solid #FFFFFF' }}
            aria-hidden="true"
          >
            <ShieldCheck className="h-3 w-3" />
          </span>
        </div>
        <div className="min-w-0">
          <p className="font-display text-[1.35rem] font-medium leading-none whitespace-nowrap" style={{ color: NAVY }}>
            {MATTHEW_NAME}
          </p>
          <p className="mt-1.5 text-[12px] font-semibold" style={{ color: BRASS }}>
            Founder & Licensed Broker
          </p>
          <a href={PHONE_TEL} className="mt-1 inline-block text-sm font-semibold" style={{ color: BLUE }}>
            {PHONE_DISPLAY}
          </a>
          <div className="mt-1.5">
            <EducatedAgentHandle showSite />
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5 border-t pt-3" style={{ borderColor: HAIRLINE }}>
        {COVERAGE.map((item) => (
          <span
            key={item}
            className="rounded-full px-2.5 py-1 text-[11px] font-semibold"
            style={{ background: PAPER, color: NAVY, border: `1px solid ${HAIRLINE}` }}
          >
            {item}
          </span>
        ))}
      </div>

      <div className="mt-4">
        <ActionDock />
      </div>

      <a
        href={BOOKING_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex w-full items-center justify-center rounded-md px-4 py-3.5 text-sm font-semibold text-white"
        style={{ background: BLUE }}
      >
        Book a Free Call
      </a>
      <div className="mt-3 text-center">
        <Link to="/get-started" className="text-[13px] font-semibold" style={{ color: BLUE }}>
          Apply Online Now
        </Link>
        <p className="mt-1.5 text-[10px] tracking-wide" style={{ color: SLATE }}>
          Independent Insurance Brokerage · NPN&nbsp;20770864
        </p>
      </div>
    </div>
  );
}

export default function DesignatedBrokerScreen({ onClose, variant = 'page' }) {
  const isSheet = variant === 'sheet';

  if (isSheet) {
    return (
      <article className="overflow-hidden bg-white" aria-labelledby="designated-broker-title">
        <div className="relative">
          <BrokerRadar compact />
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="absolute right-3 top-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-white"
              style={{ color: NAVY }}
              aria-label="Close designated broker screen"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
        <div className="-mt-4">
          <MatchSheet compact />
        </div>
      </article>
    );
  }

  return (
    <article
      className="overflow-hidden lg:grid lg:min-h-[680px] lg:grid-cols-[minmax(0,1.15fr)_minmax(420px,480px)] lg:border"
      style={{ borderColor: HAIRLINE, background: '#F3F0E8' }}
      aria-labelledby="designated-broker-title"
    >
      <BrokerRadar />
      <div className="-mt-5 lg:mt-0 lg:overflow-y-auto lg:border-l" style={{ borderColor: HAIRLINE }}>
        <div className="lg:hidden">
          <MatchSheet compact />
        </div>
        <div className="hidden lg:block">
          <MatchSheet />
        </div>
      </div>
    </article>
  );
}
