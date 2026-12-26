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
  FL_LICENSE,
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

const RADAR_PILLS = [
  { label: 'Life', className: 'left-1/2 top-[1%] -translate-x-1/2' },
  { label: 'Health', className: 'right-0 top-1/2 -translate-y-1/2' },
  { label: 'Medicare', className: 'bottom-[1%] left-1/2 -translate-x-1/2' },
  { label: 'Annuities', className: 'left-0 top-1/2 -translate-y-1/2' },
];

const RADAR_TICKS = Array.from({ length: 60 }, (_, index) => {
  const angle = (index / 60) * Math.PI * 2 - Math.PI / 2;
  const major = index % 5 === 0;
  const inner = major ? 164 : 171;
  const outer = 180;
  return {
    x1: 200 + Math.cos(angle) * inner,
    y1: 200 + Math.sin(angle) * inner,
    x2: 200 + Math.cos(angle) * outer,
    y2: 200 + Math.sin(angle) * outer,
    major,
  };
});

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
      <div className={`px-5 sm:px-7 ${compact ? 'pt-4' : 'pt-5 lg:px-9 lg:pt-8'}`}>
        <span
          className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[13px] font-semibold tracking-[0.06em] uppercase"
          style={{ background: '#FFFFFF', color: NAVY, border: `1px solid ${BRASS}` }}
        >
          <span className="designated-live-dot" aria-hidden="true" />
          Designated · Broker Match
        </span>
        <p
          className={`mt-4 font-display font-medium leading-[1.12] tracking-[-0.025em] ${compact ? 'text-[1.32rem]' : 'text-[1.55rem] lg:text-[2.05rem]'}`}
          style={{ color: NAVY }}
        >
          Insurance shouldn’t feel like learning a new language.
        </p>
        <p className={`mt-2 max-w-md leading-relaxed ${compact ? 'text-[15px]' : 'text-[15px] lg:text-[16px]'}`} style={{ color: SLATE }}>
          One independent broker searching appointed carriers for you.
        </p>
      </div>

      <div className={`relative flex flex-1 items-center justify-center ${compact ? 'px-3 py-2' : 'px-3 py-2 lg:px-10 lg:py-2'}`}>
        <div
          className={`designated-radar-stage relative ${compact ? 'h-[228px] w-[228px]' : 'h-[236px] w-[236px] lg:h-[332px] lg:w-[332px]'}`}
        >
          <div className="designated-radar-glow pointer-events-none absolute inset-[-10%] rounded-full" aria-hidden="true" />
          <svg
            className="designated-radar absolute inset-[7%] z-[1] h-[86%] w-[86%]"
            viewBox="0 0 400 400"
            role="img"
            aria-label="Searching appointed carriers and plans across Life, Health, Medicare, and Annuities"
          >
            {RADAR_TICKS.map((tick, index) => (
              <line
                key={`tick-${index}`}
                x1={tick.x1}
                y1={tick.y1}
                x2={tick.x2}
                y2={tick.y2}
                stroke={BRASS}
                strokeWidth={tick.major ? 1.35 : 0.8}
                opacity={tick.major ? 0.72 : 0.38}
              />
            ))}
            <circle cx="200" cy="200" r="168" fill="none" stroke="rgba(12,35,64,0.14)" strokeWidth="1.15" />
            <circle cx="200" cy="200" r="126" fill="none" stroke="#B8965A" strokeWidth="1" opacity="0.5" />
            <circle cx="200" cy="200" r="84" fill="none" stroke="rgba(12,35,64,0.16)" strokeWidth="1.15" />
            <circle className="designated-radar-halo" cx="200" cy="200" r="56" fill="none" stroke="#B8965A" strokeWidth="1.15" />
            <circle cx="200" cy="200" r="38" fill="rgba(255,255,255,0.55)" />
          </svg>

          <div className="designated-radar-sweep pointer-events-none absolute inset-[12%] z-[2] rounded-full" aria-hidden="true" />

          <div className="pointer-events-none absolute inset-0 z-[3] flex items-center justify-center">
            <span
              className="designated-radar-core relative inline-flex h-[48px] w-[48px] items-center justify-center rounded-full bg-white lg:h-[68px] lg:w-[68px]"
              style={{ border: `1px solid ${BRASS}`, boxShadow: '0 8px 22px rgba(12,35,64,0.08)' }}
            >
              <img src="/brand/lhi-shield-192.png" alt="" className="h-7 w-auto lg:h-9" />
            </span>
          </div>

          {RADAR_PILLS.map((pill) => (
            <span
              key={pill.label}
              className={`absolute z-[4] rounded-full px-2 py-0.5 text-[12px] font-semibold tracking-[0.02em] sm:px-2.5 sm:py-1 ${pill.className}`}
              style={{
                background: '#FFFFFF',
                color: NAVY,
                border: `1px solid ${HAIRLINE}`,
                boxShadow: '0 6px 16px rgba(12,35,64,0.08)',
              }}
            >
              {pill.label}
            </span>
          ))}
        </div>
      </div>

      <div className={`px-5 sm:px-7 ${compact ? 'pb-5' : 'pb-6 lg:px-9 lg:pb-8'}`}>
        <div className="designated-scan-track mb-3 h-px overflow-hidden" style={{ background: HAIRLINE }}>
          <span className="designated-scan-bar block h-full w-1/3" style={{ background: `linear-gradient(90deg, transparent, ${BRASS}, transparent)` }} />
        </div>
        <p className="flex items-center justify-center gap-2 text-center text-[14px] font-semibold tracking-[0.02em]" style={{ color: NAVY }} aria-live="polite">
          <span className="designated-live-dot" aria-hidden="true" />
          {SCAN_COPY[copyIndex]}
        </p>
      </div>
    </div>
  );
}

function ProgressTrack() {
  return (
    <div>
      <div className="relative h-[2px] rounded-full" style={{ background: HAIRLINE }}>
        <div className="absolute inset-y-0 left-0 w-2/3 rounded-full" style={{ background: `linear-gradient(90deg, ${NAVY}, ${BRASS})` }} />
        <span className="absolute top-1/2 left-0 h-2 w-2 -translate-y-1/2 rounded-full" style={{ background: NAVY }} />
        <span className="absolute top-1/2 left-2/3 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: BRASS }} />
        <span className="absolute top-1/2 right-0 h-2 w-2 -translate-y-1/2 rounded-full border bg-white" style={{ borderColor: HAIRLINE }} />
      </div>
      <ol className="mt-2.5 flex items-center justify-between text-[13px] font-semibold tracking-[0.04em] uppercase" aria-label="Broker match progress">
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
    { href: PHONE_TEL, label: 'Call', aria: `Call ${PHONE_DISPLAY}`, Icon: Phone },
    { href: PHONE_SMS, label: 'Text Matthew', aria: `Text Matthew at ${PHONE_DISPLAY}`, Icon: MessageSquare },
    { href: `mailto:${MATTHEW_EMAIL}`, label: 'Email', aria: `Email ${MATTHEW_EMAIL}`, Icon: Mail },
    { href: VCARD_PATH, label: 'Save Contact Card', aria: 'Save Contact Card', Icon: Download, download: VCARD_FILENAME },
  ];

  return (
    <div className="grid grid-cols-4 gap-2">
      {actions.map(({ href, label, aria, Icon, download }) => (
        <a
          key={label}
          href={href}
          aria-label={aria}
          {...(download ? { download } : {})}
          className="designated-dock-action flex min-h-[72px] flex-col items-center gap-1.5"
        >
          <span
            className="designated-dock-icon inline-flex h-12 w-12 items-center justify-center rounded-full"
            style={{ background: PAPER, color: NAVY, border: `1px solid ${HAIRLINE}` }}
          >
            <Icon className="h-[18px] w-[18px]" />
          </span>
          <span className="text-center text-[12px] font-semibold leading-tight" style={{ color: NAVY }}>{label}</span>
        </a>
      ))}
    </div>
  );
}

function MatchSheet({ compact = false }) {
  return (
    <div
      className={`relative flex flex-col bg-white ${
        compact ? 'rounded-t-[28px] px-5 pb-5 pt-2.5' : 'h-full px-7 pb-8 pt-7 lg:px-8 lg:py-8'
      }`}
    >
      {compact && (
        <div className="mx-auto mb-3.5 h-1 w-10 rounded-full" style={{ background: HAIRLINE }} aria-hidden="true" />
      )}

      <div className="flex items-start justify-between gap-3">
        <h1 id="designated-broker-title" className="font-display text-[2.05rem] font-medium leading-none tracking-[-0.025em]" style={{ color: NAVY }}>
          Designated
        </h1>
        <span
          className="mt-1 inline-flex items-center rounded-full px-2.5 py-1 text-[12px] font-semibold tracking-[0.08em] uppercase"
          style={{ background: NAVY, color: '#FFFFFF' }}
        >
          NPN 20770864
        </span>
      </div>
      <p className="mt-2.5 text-[15px] leading-relaxed" style={{ color: SLATE }}>
        Matched directly with your licensed broker — never a call center.
      </p>

      <div className={compact ? 'mt-4' : 'mt-5'}>
        <ProgressTrack />
      </div>

      <div className={`${compact ? 'mt-4 pt-4' : 'mt-5 pt-5'} flex items-start gap-4 border-t`} style={{ borderColor: HAIRLINE }}>
        <div className="relative flex-shrink-0">
          <img
            src={PORTRAIT}
            alt="Matthew Anderson, Founder and Licensed Broker"
            className="h-[72px] w-[72px] rounded-full object-cover object-top"
            style={{ boxShadow: `0 0 0 2px #FFFFFF, 0 0 0 3.5px ${BRASS}, 0 10px 22px rgba(12,35,64,0.12)` }}
          />
          <span
            className="absolute -bottom-0.5 -right-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full"
            style={{ background: NAVY, color: BRASS, border: '2px solid #FFFFFF' }}
            aria-hidden="true"
          >
            <ShieldCheck className="h-3 w-3" />
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-display text-[1.4rem] font-medium leading-none tracking-[-0.02em]" style={{ color: NAVY }}>
            {MATTHEW_NAME}
          </p>
          <p className="mt-1.5 text-[14px] font-semibold" style={{ color: NAVY }}>
            Founder & Licensed Broker · FL {FL_LICENSE}
          </p>
          <a href={PHONE_TEL} className="mt-1.5 inline-block text-[16px] font-semibold" style={{ color: BLUE }}>
            Call {PHONE_DISPLAY}
          </a>
          <div className="mt-1.5 max-w-full pr-1">
            <EducatedAgentHandle showSite />
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5 border-t pt-4" style={{ borderColor: HAIRLINE }}>
        {COVERAGE.map((item) => (
          <span
            key={item}
            className="rounded-full px-2.5 py-1 text-[13px] font-semibold"
            style={{ background: PAPER, color: NAVY, border: `1px solid ${HAIRLINE}` }}
          >
            {item}
          </span>
        ))}
      </div>

      <div className={`${compact ? 'mt-5' : 'mt-auto border-t pt-6'}`} style={compact ? undefined : { borderColor: HAIRLINE }}>
        <ActionDock />
        <a
          href={BOOKING_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="designated-primary-cta mt-5 inline-flex min-h-[48px] w-full items-center justify-center rounded-md px-4 py-3.5 text-base font-semibold text-white"
          style={{ background: BLUE }}
        >
          Book a Free Call
        </a>
        <div className="mt-3.5 text-center">
          <Link to="/get-started" className="inline-flex min-h-[48px] items-center text-[15px] font-semibold underline-offset-4 hover:underline" style={{ color: BLUE }}>
            Apply Online Now
          </Link>
          <p className="mt-2 text-[13px] tracking-[0.02em]" style={{ color: NAVY }}>
            Independent Insurance Brokerage · NPN&nbsp;20770864 · FL {FL_LICENSE}
          </p>
        </div>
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
              className="absolute right-3 top-3 z-20 inline-flex min-h-[48px] items-center gap-1.5 rounded-full bg-white px-3 text-[14px] font-semibold hover:bg-[#F8F6F1]"
              style={{ color: NAVY, border: `1px solid ${HAIRLINE}` }}
              aria-label="Close designated broker screen"
            >
              <X className="h-4 w-4" />
              Close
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
      className="overflow-hidden lg:grid lg:min-h-[700px] lg:grid-cols-[minmax(0,1.12fr)_minmax(430px,490px)] lg:items-stretch lg:border"
      style={{
        borderColor: HAIRLINE,
        background: '#F3F0E8',
        boxShadow: '0 28px 70px rgba(12,35,64,0.10), 0 2px 8px rgba(12,35,64,0.04)',
      }}
      aria-labelledby="designated-broker-title"
    >
      <BrokerRadar />
      <div className="-mt-5 lg:mt-0 lg:flex lg:h-full lg:flex-col lg:border-l" style={{ borderColor: HAIRLINE }}>
        <div className="lg:hidden">
          <MatchSheet compact />
        </div>
        <div className="hidden h-full lg:block">
          <MatchSheet />
        </div>
      </div>
    </article>
  );
}
