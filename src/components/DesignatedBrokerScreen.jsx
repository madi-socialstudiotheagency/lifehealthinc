import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Mail, MessageSquare, Phone, Search, ShieldCheck, X } from 'lucide-react';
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
import {
  DESIGNATED_CARRIERS,
  DESIGNATED_FILTERS,
  carrierPlanLabel,
  matchesCarrier,
} from '@/data/designatedCarriers';
import { BLUE, BRASS, HAIRLINE, NAVY, PAPER, PORTRAIT, SLATE } from '@/lib/brand';

const STEPS = [
  { id: 'inquiry', label: 'Inquiry' },
  { id: 'designated', label: 'Designated' },
  { id: 'coverage', label: 'Coverage' },
];

const COVERAGE = ['Life', 'Health', 'Medicare', 'Annuities'];
const DEFAULT_STATUS = 'Matched directly with your licensed broker — never a call center.';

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

function CarrierSearchPanel({
  compact = false,
  query,
  filter,
  scanning,
  selectedName,
  onQuery,
  onFilter,
  onSelect,
}) {
  const results = useMemo(
    () => DESIGNATED_CARRIERS.filter((carrier) => matchesCarrier(carrier, query, filter)),
    [query, filter],
  );

  return (
    <div
      className={`flex min-h-0 flex-col ${compact ? 'h-[248px]' : 'h-[312px] lg:h-full'}`}
      style={{ background: NAVY }}
    >
      <div className="px-4 pt-4 sm:px-5 sm:pt-5">
        <span
          className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-semibold tracking-[0.03em]"
          style={{ background: 'rgba(12,35,64,0.88)', color: '#FFFFFF', border: `1px solid ${BRASS}` }}
        >
          <span className="designated-live-dot" aria-hidden="true" />
          Designated · Carrier & Plan Match
        </span>

        <label className="mt-3 flex items-center gap-2 rounded-full bg-white px-3.5 py-2.5 shadow-lg">
          <Search className="h-4 w-4 flex-shrink-0" style={{ color: BLUE }} />
          <input
            type="search"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Search carriers or plans (Life, IUL, Medicare, Mutual of Omaha…)"
            className="w-full bg-transparent text-[13px] outline-none placeholder:text-slate-400"
            style={{ color: NAVY }}
            aria-label="Search carriers or plans"
          />
        </label>

        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Plan categories">
          {DESIGNATED_FILTERS.map((item) => {
            const active = filter === item;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onFilter(item)}
                className="flex-shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold"
                style={
                  active
                    ? { background: BRASS, color: NAVY }
                    : { background: 'rgba(255,255,255,0.08)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.16)' }
                }
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      <div className={`relative mt-3 min-h-0 flex-1 overflow-y-auto px-3 pb-4 sm:px-4 ${scanning ? 'designated-scan' : ''}`}>
        {results.length === 0 ? (
          <p className="px-2 py-6 text-center text-sm text-white/70">
            No appointed carriers match that search.
          </p>
        ) : (
          <ul className="space-y-1.5">
            {results.map((carrier) => {
              const selected = selectedName === carrier.name;
              return (
                <li key={carrier.name}>
                  <button
                    type="button"
                    onClick={() => onSelect(carrier)}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors"
                    style={{
                      background: selected ? 'rgba(184,150,90,0.16)' : 'rgba(255,255,255,0.05)',
                      border: `1px solid ${selected ? BRASS : 'rgba(255,255,255,0.08)'}`,
                    }}
                  >
                    <span
                      className="inline-flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-[11px] font-semibold"
                      style={{ background: 'rgba(15,76,129,0.9)', color: '#FFFFFF' }}
                    >
                      {carrier.name.slice(0, 2).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-white">{carrier.name}</span>
                      <span className="mt-0.5 block truncate text-[11px] text-white/65">{carrierPlanLabel(carrier)}</span>
                    </span>
                    <span
                      className="flex-shrink-0 text-[10px] font-semibold uppercase tracking-[0.12em]"
                      style={{ color: selected ? BRASS : 'rgba(255,255,255,0.55)' }}
                    >
                      {selected ? 'Matched' : 'Appointed'}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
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

function MatchSheet({ compact = false, statusLine, reviewing = false }) {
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
        {reviewing ? (
          statusLine
        ) : (
          <>
            Matched directly with your licensed broker —
            <br className="lg:hidden" />
            never a call center.
          </>
        )}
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
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [scanning, setScanning] = useState(false);

  const statusLine = selected
    ? `Reviewing: ${selected.name} · ${selected.lines.join(' & ')}`
    : DEFAULT_STATUS;

  const handleFilter = (next) => {
    setFilter(next);
    setScanning(true);
    window.setTimeout(() => setScanning(false), 420);
  };

  const searchProps = {
    query,
    filter,
    scanning,
    selectedName: selected?.name,
    onQuery: setQuery,
    onFilter: handleFilter,
    onSelect: setSelected,
  };

  if (isSheet) {
    return (
      <article className="overflow-hidden bg-white" aria-labelledby="designated-broker-title">
        <div className="relative">
          <CarrierSearchPanel compact {...searchProps} />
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
        <div className="-mt-5">
          <MatchSheet compact statusLine={statusLine} reviewing={Boolean(selected)} />
        </div>
      </article>
    );
  }

  return (
    <article
      className="overflow-hidden bg-white lg:grid lg:h-[680px] lg:grid-cols-[minmax(0,1.15fr)_minmax(420px,480px)] lg:border"
      style={{ borderColor: HAIRLINE }}
      aria-labelledby="designated-broker-title"
    >
      <CarrierSearchPanel {...searchProps} />
      <div className="-mt-6 lg:mt-0 lg:overflow-y-auto lg:border-l" style={{ borderColor: HAIRLINE }}>
        <div className="lg:hidden">
          <MatchSheet compact statusLine={statusLine} reviewing={Boolean(selected)} />
        </div>
        <div className="hidden lg:block">
          <MatchSheet statusLine={statusLine} reviewing={Boolean(selected)} />
        </div>
      </div>
    </article>
  );
}
