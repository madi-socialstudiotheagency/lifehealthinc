import React, { lazy, Suspense } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  ArrowRight, Linkedin, Instagram, Twitter, Youtube, Facebook,
  Menu, X, Users, ChevronDown, Phone,
  Heart, Shield, Activity, TrendingUp, Home as HomeIcon,
  Stethoscope, DollarSign, FileText
} from 'lucide-react';
import QuickContactBar from "./components/QuickContactBar";
import BrandLogo from "./components/BrandLogo";
import DirectContactActions from "./components/DirectContactActions";
import FormGuardFields from "./components/FormGuardFields";
import EducatedAgentHandle from "./components/EducatedAgentHandle";
import { Button } from "@/components/ui/button";
import { NAVY, BLUE, PAPER, HAIRLINE, BOOKING_URL } from "@/lib/brand";
import {
  PHONE_DISPLAY, PHONE_TEL, PHONE_SMS, MATTHEW_EMAIL, ADDRESS, FL_LICENSE,
} from "@/data/contact";

const NewsletterSignup = lazy(() => import("./components/NewsletterSignup"));
const AIAssistant = lazy(() => import("./components/AIAssistant"));

const serviceLinks = [
  { label: 'Life Insurance',        page: 'LifeInsurance',    icon: Heart,        desc: 'Term, Whole Life & IUL' },
  { label: 'Health Insurance',      page: 'HealthInsurance',  icon: Activity,     desc: 'ACA, Group & Short-Term' },
  { label: 'Medicare',              page: 'Medicare',         icon: Stethoscope,  desc: 'Advantage, Supplement & Part D' },
  { label: 'Annuities',             page: 'Annuities',        icon: TrendingUp,   desc: 'FIAs, MYGAs & Income Planning' },
  { label: 'Mortgage Protection',   page: 'MortgageProtection', icon: HomeIcon,   desc: 'Protect Your Home & Equity' },
  { label: 'Final Expense',         page: 'FinalExpense',     icon: Shield,       desc: 'Affordable End-of-Life Coverage' },
  { label: 'Whole Life',            page: 'WholeLife',        icon: DollarSign,   desc: 'Lifetime Coverage & Cash Value' },
  { label: 'IUL Structuring',       page: 'IULStructuring',   icon: FileText,     desc: 'Tax-Free Retirement Strategy' },
  { label: 'Business Health',       page: 'Employers',        icon: Users,        desc: 'Affordable Group Plans for Staff' },
];

function ServicesDropdown({ onClose }) {
  return (
    <div
      className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-[680px] rounded-md border z-50 overflow-hidden bg-white"
      style={{ borderColor: HAIRLINE, boxShadow: '0 12px 32px rgba(12,35,64,0.12)' }}
    >
      <div className="p-5">
        <p className="text-[13px] font-semibold uppercase tracking-[0.12em] mb-4" style={{ color: BLUE }}>
          All Services
        </p>
        <div className="grid grid-cols-2 gap-1">
          {serviceLinks.map(({ label, page, icon: Icon, desc }) => (
            <Link
              key={page}
              to={createPageUrl(page)}
              onClick={onClose}
              className="flex items-center gap-3 p-3 rounded-md transition-colors hover:bg-[#E8EFF6]"
            >
              <div
                className="w-9 h-9 rounded-md flex items-center justify-center flex-shrink-0"
                style={{ background: '#E8EFF6' }}
              >
                <Icon className="w-4 h-4" style={{ color: BLUE }} />
              </div>
              <div>
                <p className="text-[15px] font-semibold" style={{ color: NAVY }}>{label}</p>
                <p className="text-[14px]" style={{ color: '#2B3D52' }}>{desc}</p>
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-4 pt-4" style={{ borderTop: `1px solid ${HAIRLINE}` }}>
          <Link
            to="/get-started"
            onClick={onClose}
            className="flex items-center justify-center gap-2 w-full py-3 rounded-md font-semibold text-sm text-white"
            style={{ background: BLUE }}
          >
            Apply Online for Any Product
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const [servicesOpen, setServicesOpen] = React.useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = React.useState(false);
  const dropdownRef = React.useRef(null);

  React.useEffect(() => {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setServicesOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  if (currentPageName === 'truckers') {
    return (
      <>
        <style>{`
          [data-base44-id],[data-base44-tag],a[href*="base44"],a[href*="Base44"],div[class*="base44"],
          footer:has(a[href*="base44"]),[data-base44],.base44-powered,.powered-by-base44,
          div:has(a[href*="base44.com"]){display:none!important;visibility:hidden!important;
          opacity:0!important;position:absolute!important;left:-9999px!important;pointer-events:none!important}
        `}</style>
        <main>{children}</main>
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: PAPER }}>
      <link rel="icon" href="/brand/lhi-shield-64.png" type="image/png" />

      <script src="https://link.msgsndr.com/js/form_embed.js" type="text/javascript" async defer />
      <script dangerouslySetInnerHTML={{ __html: `window.GHL_WEBHOOK_URL="https://services.leadconnectorhq.com/hooks/lJmzDmY0fD9lzFZWj5Lw/webhook-trigger/9d701892-b155-4cca-bd54-b9b58fe42879";` }} />

      <style>{`
        :root{--brand-primary:#0C2340;--brand-secondary:#0F4C81;--brand-accent:#FFFFFF;--brand-text-on-primary:#FFFFFF}
        .social-icon{width:32px;height:32px;border-radius:4px;background:rgba(255,255,255,0.08);color:white;transition:background .2s ease;display:flex;align-items:center;justify-content:center}
        .social-icon:hover{background:rgba(255,255,255,0.16);color:#FFFFFF}
        .header-link{color:#FFFFFF;text-decoration:none;font-weight:600;font-size:15px;padding:.7rem .55rem;min-height:48px;border-radius:4px;transition:color .15s ease,background .15s ease;display:flex;align-items:center;gap:4px;white-space:nowrap}
        .header-link:hover,.header-link.active{background:rgba(255,255,255,0.12);color:#FFFFFF}
        @media (min-width:1024px) and (max-width:1279px){.header-link{padding:.7rem .4rem}}
        .header-logo{height:44px;width:auto}
        [data-base44-id],[data-base44-tag],a[href*="base44"],a[href*="Base44"],div[class*="base44"],
        footer:has(a[href*="base44"]),[data-base44],.base44-powered,.powered-by-base44,
        div:has(a[href*="base44.com"]){display:none!important;visibility:hidden!important;opacity:0!important;position:absolute!important;left:-9999px!important;pointer-events:none!important}
      `}</style>

      <div
        className="w-full text-center py-2 px-4 text-[13px] font-semibold tracking-wide text-white"
        style={{ background: NAVY, borderBottom: '1px solid rgba(255,255,255,0.08)' }}
      >
        <span className="sm:hidden">Independent Insurance Brokerage · NPN 20770864 · FL {FL_LICENSE}</span>
        <span className="hidden sm:inline">Independent Insurance Brokerage · NPN 20770864 · FL License {FL_LICENSE} · Apply online · (954) 543-0853</span>
      </div>

      <header
        className="sticky top-0 z-50 w-full py-3 text-white"
        style={{ background: NAVY, borderBottom: '1px solid rgba(255,255,255,0.08)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-4 xl:px-8">
          <div className="flex items-center justify-between gap-2 xl:gap-5">

            <Link to={createPageUrl("Home")} className="flex shrink-0 items-center gap-2">
              <BrandLogo size={40} taglineClassName="hidden 2xl:block" />
            </Link>

            <nav className="hidden lg:flex items-center gap-0.5 xl:ml-6" aria-label="Main">
              <Link to={createPageUrl("Home")} className={`header-link ${currentPageName === 'Home' ? 'active' : ''}`}>Home</Link>

              <div className="relative" ref={dropdownRef}>
                <button
                  className={`header-link ${serviceLinks.some(s => s.page === currentPageName) ? 'active' : ''}`}
                  onClick={() => setServicesOpen(v => !v)}
                  onMouseEnter={() => setServicesOpen(true)}
                >
                  Services
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${servicesOpen ? 'rotate-180' : ''}`} />
                </button>
                {servicesOpen && (
                  <div onMouseLeave={() => setServicesOpen(false)}>
                    <ServicesDropdown onClose={() => setServicesOpen(false)} />
                  </div>
                )}
              </div>

              <Link to="/employers" className={`header-link ${currentPageName === 'Employers' ? 'active' : ''}`}>For Employers</Link>
              <Link to="/carriers" className={`header-link ${currentPageName === 'Carriers' ? 'active' : ''}`}>Carriers</Link>
              <Link to={createPageUrl("About")} className={`header-link ${currentPageName === 'About' ? 'active' : ''}`}>About</Link>
              <Link to={createPageUrl("Contact")} className={`header-link ${currentPageName === 'Contact' ? 'active' : ''}`}>Contact</Link>
            </nav>

            <div className="hidden lg:flex items-center gap-1.5 xl:gap-2.5 flex-shrink-0">
              <a
                href={PHONE_TEL}
                className="inline-flex min-h-[48px] items-center gap-1.5 whitespace-nowrap rounded-md px-2 text-[15px] font-semibold text-white hover:bg-white/10 xl:px-2.5"
                aria-label={`Call ${PHONE_DISPLAY}`}
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                {PHONE_DISPLAY}
              </a>
              <Button
                asChild
                size="sm"
                className="hidden xl:inline-flex font-semibold rounded-md"
                style={{ backgroundColor: 'transparent', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.35)' }}
              >
                <Link to={createPageUrl("Clients")}>
                  <Users className="w-4 h-4 mr-1.5" />
                  Client Portal
                </Link>
              </Button>
              <Button
                asChild
                size="sm"
                className="font-semibold rounded-md"
                style={{ backgroundColor: BLUE, color: '#FFFFFF' }}
              >
                <Link to="/get-started">
                  Apply Now
                </Link>
              </Button>
              <div className="hidden 2xl:flex items-center gap-1.5 pl-3" style={{ borderLeft: '1px solid rgba(255,255,255,0.15)' }}>
                {[
                  { href: 'https://www.linkedin.com/in/matthew-anderson-797939296/', Icon: Linkedin, label: 'LinkedIn' },
                  { href: 'https://www.instagram.com/lifehealthinc', Icon: Instagram, label: 'Instagram' },
                  { href: 'https://x.com/LifeHealthInc_', Icon: Twitter, label: 'X / Twitter' },
                  { href: 'https://www.youtube.com/@lifehealthinc', Icon: Youtube, label: 'YouTube' },
                  { href: 'https://www.facebook.com/profile.php?id=61578880157602', Icon: Facebook, label: 'Facebook' },
                ].map(({ href, Icon, label }) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="social-icon" aria-label={label}>
                    <Icon className="w-3.5 h-3.5" />
                  </a>
                ))}
              </div>
            </div>

            <div className="flex flex-shrink-0 items-center gap-1 lg:hidden">
              <a
                href={PHONE_TEL}
                className="inline-flex min-h-[48px] items-center whitespace-nowrap rounded-md px-2 text-[13px] font-semibold text-white"
              >
                {PHONE_DISPLAY}
              </a>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="inline-flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-md hover:bg-white/10 transition-colors"
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="lg:hidden mt-4 pb-4" style={{ borderTop: '1px solid rgba(255,255,255,0.15)' }}>
              <nav className="flex flex-col space-y-1 mt-4">
                <Link
                  to="/get-started"
                  onClick={() => setMobileMenuOpen(false)}
                  className="mb-3 flex items-center justify-center rounded-md py-3.5 font-semibold text-base text-white"
                  style={{ background: BLUE }}
                >
                  Apply Online Now, No Call Needed
                </Link>
                <Link to={createPageUrl("Home")} className="header-link" onClick={() => setMobileMenuOpen(false)}>Home</Link>

                <button
                  className="header-link justify-between"
                  onClick={() => setMobileServicesOpen(v => !v)}
                >
                  <span>Services</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${mobileServicesOpen ? 'rotate-180' : ''}`} />
                </button>
                {mobileServicesOpen && (
                  <div className="ml-4 space-y-1">
                    {serviceLinks.map(({ label, page, icon: Icon }) => (
                      <Link
                        key={page}
                        to={createPageUrl(page)}
                        className="flex min-h-[48px] items-center gap-2 px-3 py-2 rounded-md text-base text-white hover:bg-white/10"
                        onClick={() => { setMobileMenuOpen(false); setMobileServicesOpen(false); }}
                      >
                        <Icon className="w-4 h-4 text-white/80" />
                        {label}
                      </Link>
                    ))}
                  </div>
                )}

                <Link to="/employers" className="header-link" onClick={() => setMobileMenuOpen(false)}>For Employers</Link>
                <Link to="/carriers" className="header-link" onClick={() => setMobileMenuOpen(false)}>Our Carriers</Link>
                <Link to={createPageUrl("About")} className="header-link" onClick={() => setMobileMenuOpen(false)}>About Us</Link>
                <Link to={createPageUrl("Blog")} className="header-link" onClick={() => setMobileMenuOpen(false)}>Blog</Link>
                <Link to="/coverage-brief" className="header-link" onClick={() => setMobileMenuOpen(false)}>The Coverage Brief</Link>
                <Link to={createPageUrl("Partners")} className="header-link" onClick={() => setMobileMenuOpen(false)}>Partners</Link>
                <Link to={createPageUrl("Contact")} className="header-link" onClick={() => setMobileMenuOpen(false)}>Contact</Link>

                <div className="pt-3 space-y-2">
                  <a
                    href={PHONE_TEL}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[48px] items-center justify-center rounded-md py-3 font-semibold text-base"
                    style={{ background: 'rgba(255,255,255,0.12)', color: '#FFFFFF' }}
                  >
                    Call {PHONE_DISPLAY}
                  </a>
                  <a
                    href={PHONE_SMS}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[48px] items-center justify-center rounded-md py-3 font-semibold text-base"
                    style={{ background: 'rgba(255,255,255,0.12)', color: '#FFFFFF' }}
                  >
                    Text Matthew
                  </a>
                  <a
                    href={`mailto:${MATTHEW_EMAIL}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[48px] items-center justify-center rounded-md py-3 font-semibold text-base"
                    style={{ background: 'rgba(255,255,255,0.12)', color: '#FFFFFF' }}
                  >
                    Email {MATTHEW_EMAIL}
                  </a>
                  <Button
                    asChild
                    className="w-full font-semibold rounded-md"
                    style={{ backgroundColor: '#FFFFFF', color: NAVY }}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">Prefer to talk? Book a free call</a>
                  </Button>
                  <Button
                    asChild
                    className="w-full font-semibold rounded-md"
                    style={{ backgroundColor: BLUE, color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.3)' }}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Link to={createPageUrl("Clients")}>
                      <Users className="w-4 h-4 mr-1.5" />
                      Client Portal
                    </Link>
                  </Button>
                </div>

                <div className="flex justify-center gap-3 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                  {[
                    { href: 'https://www.linkedin.com/in/matthew-anderson-797939296/', Icon: Linkedin },
                    { href: 'https://www.instagram.com/lifehealthinc', Icon: Instagram },
                    { href: 'https://x.com/LifeHealthInc_', Icon: Twitter },
                    { href: 'https://www.youtube.com/@lifehealthinc', Icon: Youtube },
                    { href: 'https://www.facebook.com/profile.php?id=61578880157602', Icon: Facebook },
                  ].map(({ href, Icon }, i) => (
                    <a key={i} href={href} target="_blank" rel="noopener noreferrer" className="social-icon">
                      <Icon className="w-3.5 h-3.5" />
                    </a>
                  ))}
                </div>
              </nav>
            </div>
          )}
        </div>
      </header>

      <main className="flex-grow">{children}</main>
      <Suspense fallback={null}><AIAssistant hidden={mobileMenuOpen || currentPageName === 'Connect'} /></Suspense>
      <QuickContactBar hidden={mobileMenuOpen || currentPageName === 'Connect'} />

      {currentPageName !== 'Clients' && (
        <div className="py-12" style={{ background: NAVY }}>
          <div className="max-w-6xl mx-auto px-4 text-center">
            <h3 className="text-2xl md:text-3xl font-medium mb-2 text-white">Already a Client?</h3>
            <p className="text-[#F8F6F1] mb-6 text-base max-w-xl mx-auto">
              Access your policy, update beneficiaries, or manage your coverage through your carrier's portal.
            </p>
            <Button asChild size="lg" style={{ backgroundColor: '#FFFFFF', color: NAVY }} className="font-semibold rounded-md">
              <Link to={createPageUrl("Clients")}>
                <Users className="w-5 h-5 mr-2" />
                Access My Carrier Portal
              </Link>
            </Button>
          </div>
        </div>
      )}

      {currentPageName !== 'Home' && currentPageName !== 'Partners' && location.pathname !== '/' && (
        <div className="py-8" style={{ background: '#0A1C33', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="max-w-6xl mx-auto px-4 text-center flex flex-col sm:flex-row justify-center items-center gap-4 sm:gap-8">
            <div>
              <p className="text-base font-semibold text-white">Are you a CPA, Attorney, Financial Advisor, or Realtor?</p>
              <p className="text-[15px] text-[#F8F6F1] mt-0.5">Earn referral income by sending clients our way.</p>
            </div>
            <Button asChild style={{ backgroundColor: BLUE, color: '#FFFFFF' }} className="font-semibold whitespace-nowrap rounded-md">
              <Link to={createPageUrl("Partners")}>
                Become a Referral Partner <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      )}

      <footer className="w-full pt-12 pb-6 text-white" style={{ background: NAVY }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="mb-8 pb-8" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <div className="max-w-2xl">
              <Suspense fallback={null}><NewsletterSignup variant="footer" /></Suspense>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div className="col-span-2 md:col-span-1">
              <BrandLogo size={44} className="mb-4" />
              <p className="text-[15px] text-[#F8F6F1] leading-relaxed">
                Licensed insurance brokerage serving clients nationwide. We shop top-rated carriers to find the best coverage at the best price.
              </p>
              <p className="mt-3 text-[14px] font-semibold text-white">NPN 20770864 · FL License {FL_LICENSE}</p>
              <div className="flex gap-2 mt-4">
                {[
                  { href: 'https://www.linkedin.com/in/matthew-anderson-797939296/', Icon: Linkedin },
                  { href: 'https://www.instagram.com/lifehealthinc', Icon: Instagram },
                  { href: 'https://x.com/LifeHealthInc_', Icon: Twitter },
                  { href: 'https://www.youtube.com/@lifehealthinc', Icon: Youtube },
                  { href: 'https://www.facebook.com/profile.php?id=61578880157602', Icon: Facebook },
                ].map(({ href, Icon }, i) => (
                  <a key={i} href={href} target="_blank" rel="noopener noreferrer" className="social-icon" style={{ width: 28, height: 28 }}>
                    <Icon className="w-3 h-3" />
                  </a>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[13px] font-semibold uppercase tracking-[0.12em] mb-3 text-white">Services</p>
              <ul className="space-y-2 text-[15px] text-[#F8F6F1]">
                {serviceLinks.map(({ label, page }) => (
                  <li key={page}>
                    <Link to={createPageUrl(page)} className="hover:text-white transition-colors">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-[13px] font-semibold uppercase tracking-[0.12em] mb-3 text-white">Company</p>
              <ul className="space-y-2 text-[15px] text-[#F8F6F1]">
                {[
                  { label: 'About Us', page: 'About' },
                  { label: 'The Coverage Brief', href: '/coverage-brief' },
                  { label: 'Blog & Resources', page: 'Blog' },
                  { label: 'Partner With Us', page: 'Partners' },
                  { label: 'Client Portal', page: 'Clients' },
                  { label: 'FAQ', page: 'FAQ' },
                ].map(({ label, page, href }) => (
                  <li key={label}>
                    <Link to={href || createPageUrl(page)} className="hover:text-white transition-colors">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-[13px] font-semibold uppercase tracking-[0.12em] mb-3 text-white">Contact</p>
              <ul className="space-y-2 text-[15px] text-[#F8F6F1]">
                <li>
                  <a href={PHONE_TEL} className="hover:text-white transition-colors text-white">
                    Call {PHONE_DISPLAY}
                  </a>
                </li>
                <li>
                  <a href={PHONE_SMS} className="hover:text-white transition-colors">
                    Text {PHONE_DISPLAY}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${MATTHEW_EMAIL}`} className="hover:text-white transition-colors">
                    {MATTHEW_EMAIL}
                  </a>
                </li>
                <li className="leading-relaxed text-[15px] pt-1 text-white">
                  {ADDRESS.street}<br />
                  {ADDRESS.city}, {ADDRESS.region} {ADDRESS.postal}
                </li>
              </ul>
              <div className="mt-4">
                <DirectContactActions compact />
              </div>
              <Button
                asChild
                size="sm"
                className="mt-4 font-semibold w-full rounded-md"
                style={{ backgroundColor: BLUE, color: '#FFFFFF' }}
              >
                <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">Book a Free Call</a>
              </Button>
            </div>
          </div>

          <div className="pt-6 flex flex-col md:flex-row justify-between items-center gap-3 text-[14px] text-[#F8F6F1]" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            <p>© {new Date().getFullYear()} LifeHealthInc LLC. All rights reserved. Licensed Insurance Brokerage.</p>
            <EducatedAgentHandle tone="dark" showSite />
            <div className="flex gap-4">
              <Link to={createPageUrl("Privacy")} className="hover:text-white transition-colors">Privacy Policy</Link>
              <Link to={createPageUrl("Terms")} className="hover:text-white transition-colors">Terms of Use</Link>
            </div>
          </div>
        </div>
      </footer>

      <FormGuardFields idPrefix="layout" />
      {currentPageName !== 'Connect' && (
        <div className="h-[calc(6.5rem+env(safe-area-inset-bottom))] md:h-40" style={{ background: NAVY }} aria-hidden="true" />
      )}
    </div>
  );
}
