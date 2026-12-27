import { Calendar, MessageSquare, Phone } from 'lucide-react';
import { BOOKING_URL, PHONE_DISPLAY, PHONE_SMS, PHONE_TEL } from '@/data/contact';
import { BLUE, HAIRLINE, NAVY } from '@/lib/brand';

const ACTIONS = [
  { href: PHONE_TEL, label: `Call ${PHONE_DISPLAY}`, Icon: Phone },
  { href: PHONE_SMS, label: 'Text Matthew', Icon: MessageSquare },
  { href: BOOKING_URL, label: 'Book a Free Call', Icon: Calendar, external: true },
];

export default function CoverageBriefContactStrip() {
  return (
    <div
      className="rounded-md border bg-white p-5"
      style={{ borderColor: HAIRLINE }}
    >
      <p className="mb-4 text-[16px] font-semibold" style={{ color: NAVY }}>
        Questions about your own coverage? Reach Matthew directly.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        {ACTIONS.map(({ href, label, Icon, external }) => (
          <a
            key={label}
            href={href}
            {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-md px-4 py-3 text-[16px] font-semibold text-white"
            style={{ background: BLUE }}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </a>
        ))}
      </div>
    </div>
  );
}
