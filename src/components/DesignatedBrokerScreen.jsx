import { Calendar, Download, MessageSquare, Phone, X } from 'lucide-react';
import {
  BOOKING_URL,
  MATTHEW_NAME,
  PHONE_DISPLAY,
  PHONE_SMS,
  PHONE_TEL,
  VCARD_FILENAME,
  VCARD_PATH,
} from '@/data/contact';
import { BLUE, BRASS, HAIRLINE, NAVY, PAPER, PORTRAIT, SLATE } from '@/lib/brand';

const STEPS = [
  { id: 'inquiry', label: 'Inquiry', state: 'done' },
  { id: 'designated', label: 'Designated to Matthew', state: 'current' },
  { id: 'review', label: 'Policy Review', state: 'next' },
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

function ProgressCue() {
  return (
    <ol className="grid grid-cols-3 gap-2" aria-label="Broker match progress">
      {STEPS.map((step) => {
        const active = step.state !== 'next';
        return (
          <li key={step.id} className="min-w-0">
            <div className="mb-2">
              <span
                className="block h-1.5 rounded-full"
                style={{ background: active ? BRASS : HAIRLINE }}
              />
            </div>
            <p
              className="text-[11px] font-semibold leading-snug"
              style={{ color: step.state === 'current' ? NAVY : SLATE }}
            >
              {step.label}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

function ActionRow() {
  const actions = [
    { href: PHONE_TEL, label: 'Call', detail: PHONE_DISPLAY, Icon: Phone, primary: true },
    { href: PHONE_SMS, label: 'Text', detail: PHONE_DISPLAY, Icon: MessageSquare },
    { href: BOOKING_URL, label: 'Book a Call', Icon: Calendar, external: true },
    { href: VCARD_PATH, label: 'Save Contact', Icon: Download, download: VCARD_FILENAME },
  ];

  return (
    <div className="grid grid-cols-2 gap-2">
      {actions.map(({ href, label, detail, Icon, primary, external, download }) => (
        <a
          key={label}
          href={href}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          {...(download ? { download } : {})}
          className="inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-2.5 sm:gap-2 sm:px-3 sm:py-3 text-sm font-semibold transition-colors"
          style={
            primary
              ? { background: BLUE, color: '#FFFFFF', border: `1px solid ${BLUE}` }
              : { background: '#FFFFFF', color: NAVY, border: `1px solid ${HAIRLINE}` }
          }
        >
          <Icon className="w-4 h-4 flex-shrink-0" />
          <span className="text-center leading-tight">
            {label}
            {detail ? <span className="block text-[11px] font-medium opacity-90">{detail}</span> : null}
          </span>
        </a>
      ))}
    </div>
  );
}

export default function DesignatedBrokerScreen({ onClose, variant = 'page' }) {
  const isSheet = variant === 'sheet';

  return (
    <article
      className={`overflow-hidden bg-white ${isSheet ? '' : 'border'}`}
      style={{ borderColor: HAIRLINE }}
      aria-labelledby="designated-broker-title"
    >
      <div
        className="relative px-5 pt-4 pb-12 sm:px-7 sm:pt-7 sm:pb-14"
        style={{
          background: NAVY,
          backgroundImage: `linear-gradient(rgba(184,150,90,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(184,150,90,0.16) 1px, transparent 1px)`,
          backgroundSize: '48px 48px',
        }}
      >
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-md text-white/80 hover:bg-white/10 hover:text-white"
            aria-label="Close designated broker screen"
          >
            <X className="w-5 h-5" />
          </button>
        )}
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] mb-3" style={{ color: BRASS }}>
          Private-client match
        </p>
        <DesignatedStatusPill />
        <h1
          id="designated-broker-title"
          className="mt-3 text-[1.75rem] sm:mt-4 sm:text-[2.15rem] font-medium leading-tight text-white"
        >
          Designated
        </h1>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/75">
          You have been matched directly to your licensed broker, not a call center.
        </p>
      </div>

      <div className="relative -mt-9 mx-3 sm:mx-5 mb-4 rounded-md border p-3 sm:p-4" style={{ borderColor: HAIRLINE, background: PAPER }}>
        <div className="rounded-md border bg-white p-4 sm:p-5" style={{ borderColor: HAIRLINE }}>
          <div className="flex items-center justify-between gap-3 mb-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: BRASS }}>
              Your designated broker
            </p>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: BRASS }}>
              <span className="designated-live-dot" aria-hidden="true" />
              Live
            </p>
          </div>

          <ProgressCue />

          <div className="mt-4 flex items-center gap-4 border-t pt-4 sm:mt-5 sm:pt-5" style={{ borderColor: HAIRLINE }}>
            <img
              src={PORTRAIT}
              alt="Matthew Anderson, Founder and Licensed Broker"
              className="h-20 w-16 sm:h-24 sm:w-[4.75rem] object-cover object-top flex-shrink-0"
              style={{ border: `1px solid ${BRASS}` }}
            />
            <div className="min-w-0">
              <p className="font-display text-2xl font-medium leading-tight" style={{ color: NAVY }}>
                {MATTHEW_NAME}
              </p>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: BRASS }}>
                Founder & Licensed Broker
              </p>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: BRASS }}>
                NPN 20770864
              </p>
              <a href={PHONE_TEL} className="mt-2 inline-block text-sm font-semibold" style={{ color: BLUE }}>
                {PHONE_DISPLAY}
              </a>
            </div>
          </div>

          <div className="mt-4 sm:mt-5">
            <ActionRow />
          </div>

          <p className="mt-4 text-center text-[11px] tracking-wide" style={{ color: SLATE }}>
            Independent Insurance Brokerage · NPN&nbsp;20770864
          </p>
        </div>
      </div>
    </article>
  );
}
