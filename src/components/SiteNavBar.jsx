import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Phone } from 'lucide-react';
import { NAVY, BLUE, HAIRLINE } from '@/lib/brand';

const LINKS = [
  { label: 'Home', to: '/HomePage' },
  { label: 'Services', to: '/LifeInsurancePage' },
  { label: 'Medicare', to: '/MedicarePage' },
  { label: 'AUM & Wealth', to: '/AUMWealthPage' },
  { label: 'About', to: '/AboutPage' },
  { label: 'Clients', to: '/Clients' },
  { label: 'Contact', to: '/ContactPage' },
];

export default function SiteNavBar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  return (
    <>
      <div className="text-white text-xs px-4 py-2 flex items-center justify-between" style={{ background: NAVY }}>
        <span>Licensed Independent Brokerage — We work for YOU, not the carrier.</span>
        <a href="tel:3057249840" className="font-semibold hover:text-white/80 transition-colors whitespace-nowrap ml-4">(305) 724-9840</a>
      </div>

      <nav className="sticky top-0 z-50 bg-white" style={{ borderBottom: `1px solid ${HAIRLINE}` }}>
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/HomePage" className="font-display text-lg font-medium tracking-tight" style={{ color: NAVY }}>
            LifeHealthInc
          </Link>

          <div className="hidden lg:flex items-center gap-1">
            {LINKS.map(({ label, to }) => (
              <Link
                key={to}
                to={to}
                className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                  pathname === to ? 'bg-[#E8EFF6]' : 'text-slate-600 hover:bg-[#E8EFF6]'
                }`}
                style={pathname === to ? { color: BLUE } : undefined}
              >
                {label}
              </Link>
            ))}
          </div>

          <a
            href="tel:3057249840"
            className="hidden lg:flex items-center gap-2 text-white text-sm font-semibold px-4 py-2 rounded-md"
            style={{ background: BLUE }}
          >
            <Phone className="w-3.5 h-3.5" /> (305) 724-9840
          </a>

          <button onClick={() => setOpen(!open)} className="lg:hidden p-2 text-gray-600">
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {open && (
          <div className="lg:hidden bg-white px-4 pb-4 pt-2 space-y-1" style={{ borderTop: `1px solid ${HAIRLINE}` }}>
            {LINKS.map(({ label, to }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setOpen(false)}
                className={`block px-3 py-2 text-sm font-medium ${
                  pathname === to ? 'bg-[#E8EFF6]' : 'text-gray-600'
                }`}
                style={pathname === to ? { color: BLUE } : undefined}
              >
                {label}
              </Link>
            ))}
            <a href="tel:3057249840" className="block mt-2 text-white text-sm font-semibold px-4 py-2 rounded-md text-center" style={{ background: BLUE }}>
              (305) 724-9840
            </a>
          </div>
        )}
      </nav>
    </>
  );
}
