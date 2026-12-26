import { Phone, MessageSquare, Mail, Calendar, MapPin } from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';
import SaveMatthewContact from '@/components/SaveMatthewContact';
import {
  MATTHEW_NAME,
  MATTHEW_TITLE,
  MATTHEW_ORG,
  MATTHEW_EMAIL,
  PHONE_DISPLAY,
  PHONE_TEL,
  PHONE_SMS,
  BOOKING_URL,
  ADDRESS_LINE,
} from '@/data/contact';

const DARK1 = '#0C2340';
const DARK2 = '#0F4C81';

export default function ConnectPage() {
  const rows = [
    { href: PHONE_TEL, Icon: Phone, label: 'Call', value: PHONE_DISPLAY },
    { href: PHONE_SMS, Icon: MessageSquare, label: 'Text', value: PHONE_DISPLAY },
    { href: `mailto:${MATTHEW_EMAIL}`, Icon: Mail, label: 'Email', value: MATTHEW_EMAIL },
    { href: BOOKING_URL, Icon: Calendar, label: 'Book a Call', value: 'Pick a time', external: true },
  ];

  return (
    <div
      className="min-h-[80vh] py-12 pb-28 px-4"
      style={{ background: `linear-gradient(180deg, ${DARK1} 0%, ${DARK2} 100%)` }}
    >
      <div className="max-w-md mx-auto rounded-3xl overflow-hidden bg-white shadow-2xl">
        <div className="px-6 pt-8 pb-6 text-center text-white" style={{ background: `linear-gradient(135deg, ${DARK1}, ${DARK2})` }}>
          <div className="flex justify-center mb-4">
            <BrandLogo size={48} />
          </div>
          <h1 className="text-2xl font-black">{MATTHEW_NAME}</h1>
          <p className="text-blue-200 text-sm mt-1">{MATTHEW_TITLE}</p>
          <p className="text-slate-300 text-xs mt-1">{MATTHEW_ORG}</p>
        </div>

        <div className="p-5 space-y-2">
          {rows.map(({ href, Icon, label, value, external }) => (
            <a
              key={label}
              href={href}
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="flex items-center gap-3 rounded-2xl border border-slate-200 px-4 py-3 hover:border-blue-300 hover:bg-slate-50 transition-colors"
            >
              <span className="w-10 h-10 rounded-xl flex items-center justify-center text-white" style={{ background: DARK2 }}>
                <Icon className="w-4 h-4" />
              </span>
              <span>
                <span className="block text-xs font-bold uppercase tracking-widest text-slate-400">{label}</span>
                <span className="block text-sm font-semibold" style={{ color: DARK1 }}>{value}</span>
              </span>
            </a>
          ))}

          <div className="flex items-start gap-3 rounded-2xl border border-slate-200 px-4 py-3">
            <span className="w-10 h-10 rounded-xl flex items-center justify-center text-white flex-shrink-0" style={{ background: DARK2 }}>
              <MapPin className="w-4 h-4" />
            </span>
            <span>
              <span className="block text-xs font-bold uppercase tracking-widest text-slate-400">Office</span>
              <span className="block text-sm font-semibold" style={{ color: DARK1 }}>{ADDRESS_LINE}</span>
            </span>
          </div>

          <SaveMatthewContact
            className="w-full mt-3"
            style={{ background: DARK2, color: '#FFFFFF' }}
          />
        </div>
      </div>
    </div>
  );
}
