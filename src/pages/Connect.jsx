import { Mail, MapPin } from 'lucide-react';
import DesignatedBrokerScreen from '@/components/DesignatedBrokerScreen';
import { ADDRESS_LINE, MATTHEW_EMAIL } from '@/data/contact';
import { HAIRLINE, NAVY, PAPER, SLATE } from '@/lib/brand';

export default function ConnectPage() {
  return (
    <div className="min-h-[80vh] py-4 pb-12 px-4 sm:py-10" style={{ background: PAPER }}>
      <div className="max-w-lg mx-auto">
        <DesignatedBrokerScreen />
        <div className="mt-4 border bg-white px-4 py-4" style={{ borderColor: HAIRLINE }}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] mb-3" style={{ color: SLATE }}>
            Also available
          </p>
          <a href={`mailto:${MATTHEW_EMAIL}`} className="flex items-center gap-3 py-2 text-sm font-semibold" style={{ color: NAVY }}>
            <Mail className="w-4 h-4" />
            {MATTHEW_EMAIL}
          </a>
          <p className="flex items-start gap-3 py-2 text-sm" style={{ color: SLATE }}>
            <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
            {ADDRESS_LINE}
          </p>
        </div>
      </div>
    </div>
  );
}
