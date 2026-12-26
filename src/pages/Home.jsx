import { lazy, Suspense, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import {
  Shield, Heart, Home as HomeIcon, Users, TrendingUp,
  Phone, Calendar, Activity, Stethoscope,
  ChevronRight, ArrowRight
} from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import DesignatedBrokerSheet from '../components/DesignatedBrokerSheet';
import EducatedAgentHandle from '../components/EducatedAgentHandle';
import { NAVY, BLUE, PAPER, HAIRLINE, SLATE, BRASS, PORTRAIT, BOOKING_URL } from '@/lib/brand';
import { FL_LICENSE, MATTHEW_EMAIL, PHONE_DISPLAY, PHONE_SMS, PHONE_TEL } from '@/data/contact';

const NewsletterModal = lazy(() => import('../components/NewsletterModal'));
const TestimonialSlider = lazy(() => import('../components/TestimonialSlider'));
const ReferralForm = lazy(() => import('../components/ReferralForm'));

const TRUST_CARRIERS = [
  { name: 'Mutual of Omaha', src: '/assets/img/f267bfa2d_mu7032g39d-mutual-of-omaha-logo-get-appointed-with-mutual-of-omaha-new-horizons-insurance.png' },
  { name: 'Foresters', src: '/assets/img/d8e6bd945_image.png' },
  { name: 'F&G', src: '/assets/img/c0a40b5a9_image.png' },
  { name: 'National Life Group', src: '/assets/img/49d1d9115_image.png' },
  { name: 'Corebridge Financial', src: '/assets/img/51dc71410_image.png' },
  { name: 'Allianz', src: '/assets/img/7d06e82b4_image.png' },
  { name: 'Athene', src: '/assets/img/14aec61fb_image.png' },
];

const stats = [
  { value: '20770864', label: 'National Producer Number' },
  { value: '15', label: 'Carrier Partners' },
  { value: '100%', label: 'Independent & Unbiased' },
  { value: '$0', label: 'Consultation Fee' },
];

const whyUs = [
  { title: 'Independent Brokers', desc: 'We\'re not captive agents. We work for YOU — not any single insurance company — so you always get an unbiased recommendation.' },
  { title: 'Multi-State Licensed', desc: 'LifeHealthInc is a multi-state licensed independent brokerage. We confirm appointment and product availability for your state before you apply.' },
  { title: 'Fast, No-Pressure Process', desc: 'Most clients have quotes in under 24 hours. No hard selling — just clear information and a path to the right coverage.' },
  { title: 'No Cost to You', desc: 'Our brokerage fee is paid by the carrier. Your quote, consultation, and ongoing service are completely free.' },
];

const faqs = [
  { q: 'Is your consultation really free?', a: 'Yes — 100%. Our compensation comes from the carrier after you enroll in a plan. You pay nothing for our time, recommendations, or ongoing support.' },
  { q: 'How do I know you\'re recommending the best plan?', a: 'Because we\'re independent brokers, we have no incentive to steer you toward one carrier. We shop top-rated carriers and show you your top options side by side.' },
  { q: 'Can you help someone in my state?', a: 'LifeHealthInc is a multi-state licensed independent brokerage. Tell us where you live and we will confirm we can place coverage there — by phone or video if you prefer.' },
  { q: 'I already have coverage. Can you still help?', a: 'Absolutely. We do free policy reviews all the time. Many clients find they\'re overpaying or underinsured. A second opinion costs nothing.' },
  { q: 'What is the difference between Medicare Advantage and Medicare Supplement?', a: 'Medicare Advantage replaces Original Medicare with an all-in-one plan. Medicare Supplement (Medigap) works alongside Original Medicare to fill coverage gaps. The right choice depends on your health, budget, and preferred doctors — we\'ll walk you through both.' },
  { q: 'What is an IUL and is it right for me?', a: 'An Indexed Universal Life (IUL) policy is a permanent life insurance product that builds tax-deferred cash value linked to a market index — with a floor of 0%, so you can\'t lose principal to market crashes. It\'s a powerful retirement supplement for the right client. Book a free call and we\'ll show you an illustration.' },
];

const HOW_STEPS = [
  { n: '01', title: 'Tell us about you', text: 'One form, about five minutes. No account and no password.' },
  { n: '02', title: 'Matthew shops the carriers', text: "He compares the companies we're appointed with for your age, state and budget." },
  { n: '03', title: 'You get your answer', text: 'When the carrier decides, we email or text you the result, the monthly cost and what it covers.' },
  { n: '04', title: "Sign when you're ready", text: 'Review it, e-sign, done. If you want a person to walk you through it, book a time.' },
];

const COVERAGE_ROWS = [
  { title: 'Health insurance', blurb: 'See live prices and enroll online', page: 'HealthInsurance', icon: Activity },
  { title: 'Life insurance', blurb: 'Term, whole life and IUL', page: 'LifeInsurance', icon: Heart },
  { title: 'Medicare', blurb: 'Advantage, Supplement and Part D', page: 'Medicare', icon: Stethoscope },
  { title: 'Health insurance for your business', blurb: 'Group plans for small and large teams', page: 'Employers', icon: Users },
  { title: 'Mortgage protection', blurb: 'Keep your family in the house', page: 'MortgageProtection', icon: HomeIcon },
  { title: 'Final expense', blurb: 'Burial coverage, no medical exam', page: 'FinalExpense', icon: Shield },
  { title: 'Annuities', blurb: 'Guaranteed retirement income', page: 'Annuities', icon: TrendingUp },
];

export default function Home() {
  const [showNewsletter, setShowNewsletter] = useState(false);
  const [designatedOpen, setDesignatedOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowNewsletter(true), 8000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="overflow-x-hidden" style={{ background: PAPER }}>
      <section className="relative overflow-hidden" style={{ background: PAPER }}>
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage: `linear-gradient(${HAIRLINE} 1px, transparent 1px), linear-gradient(90deg, ${HAIRLINE} 1px, transparent 1px)`,
            backgroundSize: '72px 72px',
          }}
          aria-hidden="true"
        />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20 lg:py-[5.25rem] grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-7">
            <p className="section-kicker">Private-client insurance brokerage</p>
            <div className="h-px w-16 mb-7" style={{ background: BRASS }} />
            <h1
              className="font-display text-[2.55rem] sm:text-[3.2rem] md:text-[3.85rem] font-medium leading-[1.04] mb-6"
              style={{ color: NAVY, letterSpacing: '-0.025em' }}
            >
              Coverage,{' '}
              <em className="italic font-medium" style={{ color: BLUE }}>designated</em>
              <br />
              with a licensed broker.
            </h1>
            <p className="max-w-xl text-[1.0625rem] md:text-[1.125rem] leading-[1.7] mb-9" style={{ color: SLATE }}>
              Life, health, Medicare and annuity options from appointed carriers. One application, reviewed by Matthew Anderson — no phone call required unless you want one.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 pr-14 sm:pr-0">
              <Button asChild size="lg" className="w-full sm:w-auto font-semibold text-base px-7 py-6 rounded-md" style={{ background: BLUE, color: '#FFFFFF' }}>
                <Link to="/get-started">Apply Online Now</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="w-full sm:w-auto font-semibold text-base px-7 py-6 rounded-md" style={{ borderColor: NAVY, color: NAVY, background: 'transparent' }}>
                <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">
                  <Calendar className="w-4 h-4 mr-2" />
                  Book a Free Call
                </a>
              </Button>
            </div>
            <div className="mt-8 border-t pt-5" style={{ borderColor: 'rgba(184,150,90,0.42)' }}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[15px] font-semibold tracking-[-0.01em]">
                <a href={PHONE_TEL} className="underline-offset-4 hover:underline" style={{ color: NAVY }}>
                  Call {PHONE_DISPLAY}
                </a>
                <span aria-hidden="true" style={{ color: BRASS }}>·</span>
                <a href={PHONE_SMS} className="underline-offset-4 hover:underline" style={{ color: NAVY }}>
                  Text Matthew
                </a>
                <span aria-hidden="true" style={{ color: BRASS }}>·</span>
                <a href={`mailto:${MATTHEW_EMAIL}`} className="underline-offset-4 hover:underline" style={{ color: NAVY }}>
                  {MATTHEW_EMAIL}
                </a>
                <span aria-hidden="true" style={{ color: BRASS }}>·</span>
                <EducatedAgentHandle />
              </div>
            </div>
            <p className="mt-6 text-[14px] tracking-wide" style={{ color: NAVY }}>
              Independent Insurance Brokerage · NPN 20770864 · FL License {FL_LICENSE} · Apply online in minutes
            </p>
          </div>

          <div className="lg:col-span-5">
            <figure
              className="bg-white p-3 md:p-3.5"
              style={{
                border: `1px solid ${HAIRLINE}`,
                boxShadow: '0 22px 54px rgba(12,35,64,0.10), 0 2px 8px rgba(12,35,64,0.04)',
              }}
            >
              <div className="flex items-center justify-between px-1 pb-3">
                <span className="inline-flex items-center gap-2 text-[13px] font-semibold tracking-[0.12em] uppercase" style={{ color: NAVY }}>
                  <span className="designated-live-dot" aria-hidden="true" />
                  Designated Broker
                </span>
                <span className="text-[13px] font-semibold tracking-[0.12em] uppercase" style={{ color: NAVY }}>
                  Direct
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDesignatedOpen(true)}
                className="relative block w-full overflow-hidden text-left"
                style={{ border: `1px solid ${HAIRLINE}` }}
                aria-haspopup="dialog"
                aria-expanded={designatedOpen}
                aria-label="Open designated broker screen for Matthew Anderson"
              >
                <img
                  src={PORTRAIT}
                  alt="Matthew Anderson, Founder and Licensed Broker"
                  className="w-full aspect-[4/5] object-cover object-top"
                />
              </button>
              <figcaption className="px-1 pt-4 pb-1">
                <p className="font-display text-[1.45rem] font-medium tracking-[-0.02em]" style={{ color: NAVY }}>Matthew Anderson</p>
                <p className="text-[14px] tracking-[0.04em] mt-1.5 font-semibold" style={{ color: NAVY }}>
                  Founder & Licensed Broker · NPN 20770864 · FL {FL_LICENSE}
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t pt-3" style={{ borderColor: HAIRLINE }}>
                  <button
                    type="button"
                    onClick={() => setDesignatedOpen(true)}
                    className="min-h-[48px] text-[15px] font-semibold tracking-wide underline-offset-4 hover:underline"
                    style={{ color: BLUE }}
                  >
                    View designated broker →
                  </button>
                  <EducatedAgentHandle />
                </div>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="bg-white" style={{ borderTop: `1px solid ${HAIRLINE}`, borderBottom: `1px solid ${HAIRLINE}` }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
          <p className="section-kicker text-center mb-5">
            Appointed carriers
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-5">
            {TRUST_CARRIERS.map(({ name, src }) => (
              <div key={name} className="flex items-center justify-center h-10 min-w-[88px]" title={name}>
                {src ? (
                  <img src={src} alt={name} className="carrier-logo" />
                ) : (
                  <span className="text-[14px] font-semibold tracking-wide" style={{ color: NAVY }}>{name}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16" style={{ background: PAPER }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 border bg-white" style={{ borderColor: HAIRLINE }}>
            <div className="lg:col-span-5 p-7 md:p-9 border-b lg:border-b-0 lg:border-r" style={{ borderColor: HAIRLINE }}>
              <p className="section-kicker">Real client price</p>
              <p className="font-display text-5xl md:text-6xl font-medium leading-none tabular mb-3" style={{ color: NAVY, fontVariantNumeric: 'tabular-nums' }}>
                $179<span className="text-xl" style={{ color: SLATE }}>/month</span>
              </p>
              <p className="text-[1.0625rem] leading-relaxed mb-6" style={{ color: SLATE }}>
                Age 23, a Manhattan Life health plan, found by shopping carriers through LifeHealthInc.
              </p>
              <Link to="/health-quote" className="btn-brand">
                See my price <ArrowRight className="w-4 h-4" />
              </Link>
              <p className="text-[14px] mt-5 leading-relaxed" style={{ color: SLATE }}>
                Example of one client's actual premium for a fixed-benefit health plan, which pays set cash amounts for covered services and is not ACA major medical coverage. Your price depends on age, ZIP code, health, household and the plan you choose, and is set by the carrier.
              </p>
            </div>
            <div className="lg:col-span-7 p-7 md:p-9">
              <p className="section-kicker">The practice</p>
              <h2 className="text-3xl font-medium mb-6" style={{ color: NAVY }}>A brokerage that works for the client.</h2>
              <dl className="divide-y" style={{ borderColor: HAIRLINE }}>
                {stats.map(({ value, label }) => (
                  <div key={label} className="flex items-baseline justify-between gap-6 py-3.5" style={{ borderColor: HAIRLINE }}>
                    <dt className="text-[1.0625rem]" style={{ color: SLATE }}>{label}</dt>
                    <dd className="font-display text-2xl font-medium tabular" style={{ color: NAVY, fontVariantNumeric: 'tabular-nums' }}>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20 bg-white" style={{ borderTop: `1px solid ${HAIRLINE}`, borderBottom: `1px solid ${HAIRLINE}` }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="section-kicker">How it works</p>
            <h2 className="text-3xl md:text-4xl font-medium leading-tight mb-3" style={{ color: NAVY }}>
              Get covered without picking up the phone
            </h2>
            <p className="text-[1.0625rem] md:text-lg" style={{ color: SLATE }}>
              Four steps, and only the first one takes any effort.
            </p>
          </div>

          <ol className="grid md:grid-cols-2 gap-x-14 gap-y-10">
            {HOW_STEPS.map(({ n, title, text }) => (
              <li key={n} className="grid grid-cols-[auto_1fr] gap-5 items-start">
                <span className="font-display text-4xl md:text-5xl font-medium leading-none tabular" style={{ color: BRASS, fontVariantNumeric: 'tabular-nums' }}>
                  {n}
                </span>
                <div className="pt-1 border-t" style={{ borderColor: HAIRLINE }}>
                  <h3 className="font-medium text-2xl leading-snug mt-3" style={{ color: NAVY }}>{title}</h3>
                  <p className="text-[1.0625rem] leading-relaxed mt-2" style={{ color: SLATE }}>{text}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-12">
            <Link to="/get-started" className="btn-brand">
              Start step one <ArrowRight className="w-4 h-4" />
            </Link>
            <p className="text-[1.0625rem] mt-3" style={{ color: SLATE }}>
              Rather talk it through first?{' '}
              <Link to="/quote" className="font-semibold underline" style={{ color: BLUE }}>Book a Free Call</Link>
            </p>
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20" style={{ background: PAPER }}>
        <div className="max-w-4xl mx-auto px-5">
          <p className="section-kicker">Coverage</p>
          <h2 className="text-3xl md:text-4xl font-medium leading-tight mb-2" style={{ color: NAVY }}>
            What do you want to cover?
          </h2>
          <p className="text-[1.0625rem] md:text-lg mb-8" style={{ color: SLATE }}>
            Pick one and you'll land on the application for it.
          </p>
          <ul className="border divide-y bg-white" style={{ borderColor: HAIRLINE }}>
            {COVERAGE_ROWS.map(({ title, blurb, page }) => (
              <li key={title} style={{ borderColor: HAIRLINE }}>
                <Link to={createPageUrl(page)} className="flex min-h-[64px] items-center gap-4 px-5 py-4 md:py-5 hover:bg-[#F8F6F1] transition-colors">
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-[1.0625rem] leading-snug" style={{ color: NAVY }}>{title}</span>
                    <span className="block text-[15px] leading-snug mt-0.5" style={{ color: SLATE }}>{blurb}</span>
                  </span>
                  <ChevronRight className="w-5 h-5 flex-shrink-0" style={{ color: BRASS }} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-14 items-start">
            <div>
              <p className="section-kicker">Why LifeHealthInc</p>
              <h2 className="text-4xl md:text-5xl font-medium mb-6" style={{ color: NAVY }}>
                We work for you.
                <br />
                Not the carrier.
              </h2>
              <p className="leading-relaxed mb-8" style={{ color: SLATE }}>
                As fully independent brokers, we have no loyalty to any single insurance company.
                Our only job is to find the right coverage at the right price — then stick around to make sure it keeps working for you.
              </p>
              <div className="divide-y" style={{ borderColor: HAIRLINE }}>
                {whyUs.map(({ title, desc }) => (
                  <div key={title} className="py-4 first:pt-0" style={{ borderColor: HAIRLINE }}>
                    <p className="font-semibold text-[1.0625rem] mb-1" style={{ color: NAVY }}>{title}</p>
                    <p className="text-[1.0625rem] leading-relaxed" style={{ color: SLATE }}>{desc}</p>
                  </div>
                ))}
              </div>
              <Button asChild size="lg" className="mt-8 font-semibold px-7 rounded-md" style={{ background: BLUE, color: '#FFFFFF' }}>
                <Link to={createPageUrl("About")}>Meet the Team <ArrowRight className="w-4 h-4 ml-2" /></Link>
              </Button>
            </div>

            <div className="border bg-white p-3" style={{ borderColor: HAIRLINE }}>
              <img src={PORTRAIT} alt="Matthew Anderson" className="w-full aspect-[4/5] object-cover object-top" />
              <div className="p-4">
                <p className="font-display text-2xl font-medium" style={{ color: NAVY }}>Matthew Anderson</p>
                <p className="text-[1.0625rem] mt-1" style={{ color: SLATE }}>Founder & Licensed Broker</p>
                <p className="text-[15px] mt-2 font-semibold tracking-wide" style={{ color: NAVY }}>NPN 20770864 · FL License {FL_LICENSE}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24" style={{ background: NAVY }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="section-kicker section-kicker-on-navy">Client Reviews</p>
            <h2 className="text-4xl font-medium text-white mb-3">What Our Clients Say</h2>
            <p className="text-[#F8F6F1] text-[1.0625rem]">Verified Google reviews from clients we have helped</p>
          </div>
          <Suspense fallback={null}><TestimonialSlider /></Suspense>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="section-kicker">Common Questions</p>
            <h2 className="text-4xl font-medium mb-4" style={{ color: NAVY }}>Frequently Asked Questions</h2>
            <p style={{ color: SLATE }}>Still not sure? <Link to={createPageUrl("Contact")} className="underline" style={{ color: BLUE }}>Reach out directly.</Link></p>
          </div>
          <Accordion type="single" collapsible className="space-y-0 border-t" style={{ borderColor: HAIRLINE }}>
            {faqs.map(({ q, a }, i) => (
              <AccordionItem key={i} value={`faq-${i}`} className="border-b px-0" style={{ borderColor: HAIRLINE }}>
                <AccordionTrigger className="min-h-[56px] font-semibold text-left text-[1.0625rem] py-5" style={{ color: NAVY }}>{q}</AccordionTrigger>
                <AccordionContent className="text-[1.0625rem] leading-relaxed pb-5" style={{ color: SLATE }}>{a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <div className="text-center mt-10">
            <Link to={createPageUrl("FAQ")} className="inline-flex min-h-[48px] items-center gap-2 font-semibold text-[1.0625rem]" style={{ color: BLUE }}>
              View All FAQs <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 text-white text-center" style={{ background: NAVY }}>
        <div className="max-w-3xl mx-auto px-4">
          <p className="section-kicker section-kicker-on-navy">Get Started Today</p>
          <h2 className="text-4xl md:text-5xl font-medium mb-5 text-white">
            Your free consultation
            <br />
            is one click away
          </h2>
          <p className="text-[#F8F6F1] text-lg mb-10 leading-relaxed">
            No sales pressure. No jargon. Just honest advice from a licensed broker who's on your side.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild size="lg" className="font-semibold text-base px-8 py-6 rounded-md" style={{ background: BLUE, color: '#FFFFFF' }}>
              <Link to="/quote">
                <Calendar className="w-5 h-5 mr-2" />
                Book My Free Consultation
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="font-semibold text-base px-8 py-6 rounded-md" style={{ borderColor: 'rgba(255,255,255,0.5)', color: '#FFFFFF', background: 'transparent' }}>
              <a href="tel:9545430853">
                <Phone className="w-5 h-5 mr-2" />
                Call (954) 543-0853
              </a>
            </Button>
          </div>
          <p className="text-[15px] text-[#F8F6F1] mt-6">Independent Insurance Brokerage · NPN 20770864 · FL License {FL_LICENSE} · No commitment required</p>
        </div>
      </section>

      <section className="py-16" style={{ background: PAPER }}>
        <div className="max-w-3xl mx-auto px-4">
          <div className="text-center mb-8">
            <p className="section-kicker">Referral Program</p>
            <h2 className="text-3xl font-medium mb-2" style={{ color: NAVY }}>Know Someone Who Needs Coverage?</h2>
            <p className="text-[1.0625rem]" style={{ color: SLATE }}>Refer a friend or family member and we'll take great care of them.</p>
          </div>
          <Suspense fallback={null}><ReferralForm /></Suspense>
        </div>
      </section>

      {showNewsletter && (
        <Suspense fallback={null}>
          <NewsletterModal onClose={() => setShowNewsletter(false)} />
        </Suspense>
      )}

      <DesignatedBrokerSheet open={designatedOpen} onClose={() => setDesignatedOpen(false)} />
    </div>
  );
}
