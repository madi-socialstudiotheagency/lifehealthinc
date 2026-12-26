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
import { BLUE, BRASS, HAIRLINE, NAVY, PAPER, PORTRAIT, SLATE } from '@/lib/brand';

const STEPS = [
  { id: 'inquiry', label: 'Inquiry' },
  { id: 'designated', label: 'Designated' },
  { id: 'coverage', label: 'Coverage' },
];

const COVERAGE = ['Life', 'Health', 'Medicare', 'Annuities'];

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

function DesignatedMap({ compact = false }) {
  return (
    <div className={`relative overflow-hidden ${compact ? 'h-[172px]' : 'h-[280px] lg:h-full lg:min-h-[560px]'}`} style={{ background: NAVY }}>
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 640 520"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="designated-water" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0A1C33" />
            <stop offset="100%" stopColor="#0C2340" />
          </linearGradient>
          <linearGradient id="designated-route" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#0F4C81" />
            <stop offset="55%" stopColor="#B8965A" />
            <stop offset="100%" stopColor="#D4BC8A" />
          </linearGradient>
        </defs>
        <rect width="640" height="520" fill="url(#designated-water)" />
        <path
          d="M430 0 C470 70 455 130 510 175 C575 228 640 210 640 210 L640 520 L455 520 C470 430 430 390 455 320 C478 255 430 210 448 140 C460 88 430 40 430 0 Z"
          fill="#0A2744"
          opacity="0.9"
        />
        <path
          d="M448 18 C486 86 468 142 522 188 C586 240 640 228 640 228"
          fill="none"
          stroke="#1B4A73"
          strokeWidth="1.4"
          opacity="0.7"
        />
        <path
          d="M468 0 C500 78 486 150 538 198 C590 244 640 236 640 236"
          fill="none"
          stroke="#163E63"
          strokeWidth="1"
          opacity="0.55"
        />
        <g fill="none" stroke="#1A446C" strokeWidth="1.05" opacity="0.62">
          <path d="M0 92 C90 86 170 104 250 96 C330 88 390 108 448 102" />
          <path d="M0 168 C110 176 190 154 280 166 C350 176 410 158 468 170" />
          <path d="M0 254 C80 246 160 268 250 256 C340 244 400 266 462 252" />
          <path d="M0 338 C100 348 180 326 270 340 C350 352 400 330 446 338" />
          <path d="M0 424 C90 416 180 438 270 426 C350 416 400 434 430 428" />
          <path d="M64 0 C70 90 52 170 68 260 C82 350 58 430 66 520" />
          <path d="M148 0 C140 100 162 180 150 270 C140 360 158 440 150 520" />
          <path d="M236 0 C248 80 226 170 240 250 C252 340 228 430 238 520" />
          <path d="M328 0 C318 90 340 180 326 270 C314 360 336 440 328 500" />
          <path d="M404 40 C396 120 418 190 406 270 C396 330 410 360 404 390" />
        </g>
        <g fill="none" stroke="#2A628F" strokeWidth="2.15" opacity="0.5">
          <path d="M0 210 C120 198 220 224 330 208 C390 200 430 214 468 206" />
          <path d="M196 0 C188 140 210 280 198 420 C194 470 200 500 198 520" />
        </g>
        <path d="M40 300 C90 286 130 310 168 292" fill="none" stroke="#1E527A" strokeWidth="1.3" opacity="0.45" />
        <g fill="#123552" opacity="0.55">
          <rect x="88" y="96" width="52" height="36" rx="2" />
          <rect x="172" y="246" width="58" height="48" rx="2" />
          <rect x="266" y="164" width="54" height="46" rx="2" />
          <rect x="92" y="330" width="48" height="42" rx="2" />
          <rect x="268" y="330" width="52" height="44" rx="2" />
          <rect x="354" y="248" width="46" height="46" rx="2" />
        </g>
        <path
          d="M118 392 C168 392 188 338 236 318 C292 294 318 250 372 214 C414 186 438 168 486 154"
          fill="none"
          stroke="url(#designated-route)"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <circle cx="118" cy="392" r="11" fill="#0C2340" stroke="#F8F6F1" strokeWidth="2.2" />
        <circle cx="118" cy="392" r="4.2" fill="#F8F6F1" />
        <circle className="designated-beacon" cx="486" cy="154" r="18" fill="none" stroke="#B8965A" strokeWidth="1.4" />
        <circle cx="486" cy="154" r="12" fill="#0F4C81" stroke="#B8965A" strokeWidth="2.2" />
        <circle cx="486" cy="154" r="4.4" fill="#F8F6F1" />
      </svg>

      <div className="absolute left-4 top-4 sm:left-5 sm:top-5">
        <span
          className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-[0.03em] shadow-lg"
          style={{ background: 'rgba(12,35,64,0.88)', color: '#FFFFFF', border: `1px solid ${BRASS}` }}
        >
          <span className="designated-live-dot" aria-hidden="true" />
          Designated · Direct Broker Active
        </span>
      </div>

      <div className="absolute bottom-8 left-4 right-4 flex items-end justify-between gap-3 sm:bottom-10 sm:left-6 sm:right-6">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/55">From</p>
          <p className="font-display text-lg text-white leading-none mt-1">You</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: BRASS }}>To</p>
          <p className="font-display text-lg text-white leading-none mt-1">Matthew Anderson</p>
        </div>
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

function MatchSheet({ onClose, compact = false }) {
  return (
    <div className={`relative bg-white ${compact ? 'rounded-t-[28px] px-5 pb-4 pt-2.5' : 'px-6 pb-7 pt-5 lg:px-7 lg:py-7'}`}>
      {compact && (
        <div className="mx-auto mb-3 h-1 w-10 rounded-full" style={{ background: HAIRLINE }} aria-hidden="true" />
      )}
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-[#F8F6F1]"
          aria-label="Close designated broker screen"
        >
          <X className="h-5 w-5" />
        </button>
      )}

      <div className="flex items-start justify-between gap-3 pr-8">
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
      <p className="mt-2 text-[12px] leading-snug lg:whitespace-nowrap sm:text-[13px]" style={{ color: SLATE }}>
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
          <DesignatedMap compact />
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full text-white/85 hover:bg-white/10"
              aria-label="Close designated broker screen"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
        <div className="-mt-6">
          <MatchSheet compact />
        </div>
      </article>
    );
  }

  return (
    <article
      className="overflow-hidden bg-white lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(420px,480px)] lg:border"
      style={{ borderColor: HAIRLINE }}
      aria-labelledby="designated-broker-title"
    >
      <DesignatedMap />
      <div className="-mt-7 lg:mt-0 lg:border-l" style={{ borderColor: HAIRLINE }}>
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
