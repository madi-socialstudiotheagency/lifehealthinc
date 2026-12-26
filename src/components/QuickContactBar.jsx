import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Phone, MessageSquare, Calendar } from 'lucide-react';
import { PHONE_TEL, PHONE_SMS, PHONE_DISPLAY, BOOKING_URL } from '@/data/contact';

const HIDDEN_PREFIXES = ['/client-portal', '/agent-dashboard', '/admin-settings'];

export default function QuickContactBar({ hidden = false }) {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const [revealed, setRevealed] = useState(!isHome);

  useEffect(() => {
    if (!isHome) {
      setRevealed(true);
      return undefined;
    }

    const onScroll = () => {
      setRevealed(window.scrollY > Math.min(window.innerHeight * 0.62, 520));
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isHome]);

  if (hidden || HIDDEN_PREFIXES.some((p) => pathname.startsWith(p))) return null;

  const actions = [
    { href: PHONE_TEL, label: 'Call', aria: `Call ${PHONE_DISPLAY}`, Icon: Phone },
    { href: PHONE_SMS, label: 'Text Matthew', aria: `Text Matthew at ${PHONE_DISPLAY}`, Icon: MessageSquare },
    {
      href: BOOKING_URL,
      label: 'Book a Free Call',
      aria: 'Book a Free Call with Matthew Anderson',
      Icon: Calendar,
      external: true,
    },
  ];

  return (
    <>
      {/* Mobile: full-width bottom action bar with safe-area padding */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-white/10"
        style={{
          background: 'linear-gradient(135deg, #0C2340 0%, #0F4C81 100%)',
          paddingBottom: 'env(safe-area-inset-bottom)',
          boxShadow: '0 -8px 24px rgba(12,35,64,0.28)',
        }}
        aria-label="Quick contact"
      >
        <div className="grid grid-cols-3 gap-1 px-2 pt-2 pb-2">
          {actions.map(({ href, label, aria, Icon, external }) => (
            <a
              key={label}
              href={href}
              aria-label={aria}
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-[13px] font-bold text-white"
            >
              <Icon className="w-5 h-5" />
              {label}
            </a>
          ))}
        </div>
      </nav>

      {/* Desktop: unobtrusive floating pill, revealed after the homepage hero */}
      <nav
        className={`hidden md:flex fixed bottom-5 left-6 z-40 items-center gap-1 rounded-full px-1.5 py-1.5 transition-opacity duration-200 ${
          revealed ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        style={{
          background: 'linear-gradient(135deg, #0C2340 0%, #0F4C81 100%)',
          boxShadow: '0 10px 30px rgba(12,35,64,0.28)',
          border: '1px solid rgba(255,255,255,0.12)',
        }}
        aria-label="Quick contact"
        aria-hidden={!revealed}
      >
        {actions.map(({ href, label, aria, Icon, external }) => (
          <a
            key={label}
            href={href}
            aria-label={aria}
            tabIndex={revealed ? 0 : -1}
            {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full px-4 py-2 text-[15px] font-bold text-white hover:bg-white/10 transition-colors"
          >
            <Icon className="w-4 h-4" />
            {label}
          </a>
        ))}
      </nav>
    </>
  );
}
