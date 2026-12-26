import { Phone, MessageSquare, Mail, Calendar } from 'lucide-react';
import {
  PHONE_DISPLAY,
  PHONE_TEL,
  PHONE_SMS,
  MATTHEW_EMAIL,
  BOOKING_URL,
} from '@/data/contact';

const ACTIONS = [
  { key: 'call', href: PHONE_TEL, label: `Call ${PHONE_DISPLAY}`, short: 'Call', Icon: Phone },
  { key: 'text', href: PHONE_SMS, label: `Text Matthew`, short: 'Text Matthew', Icon: MessageSquare },
  { key: 'email', href: `mailto:${MATTHEW_EMAIL}`, label: MATTHEW_EMAIL, short: 'Email', Icon: Mail },
  { key: 'book', href: BOOKING_URL, label: 'Book a Free Call', short: 'Book a Free Call', Icon: Calendar, external: true },
];

export default function DirectContactActions({ tone = 'dark', compact = false }) {
  const dark = tone === 'dark';
  return (
    <div className={`flex flex-wrap ${compact ? 'gap-2' : 'gap-3'} justify-center`}>
      {ACTIONS.map(({ key, href, label, short, Icon, external }) => (
        <a
          key={key}
          href={href}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl font-bold transition-colors ${
            compact ? 'px-3 py-2 text-[13px]' : 'px-4 py-2.5 text-[15px]'
          }`}
          style={
            dark
              ? { background: 'rgba(255,255,255,0.12)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.22)' }
              : { background: '#FFFFFF', color: '#1A3586', border: '1px solid #dbe4f0' }
          }
        >
          <Icon className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
          {compact ? short : label}
        </a>
      ))}
    </div>
  );
}
