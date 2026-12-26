import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { ArrowRight, Phone, Calendar, MapPin } from 'lucide-react';
import { NAVY, BLUE, PAPER, HAIRLINE, SLATE } from '@/lib/brand';

const TEAM = [
  {
    name: 'Matthew Anderson',
    title: 'Founder & Licensed Broker',
    npn: '20770864',
    image: '/assets/img/98348aea7_D2X_8468.jpg',
    objectPosition: 'object-top',
    bg: undefined,
    bio: "Matthew founded LifeHealthInc to make life and health insurance simple, fast and honest. Over the last five years he has personally written about 500 insurance applications, which means he has seen almost every situation a family or business owner can bring to the table and knows exactly which carrier will say yes. That volume is why he built LifeHealthInc to work online: you share your details once, and Matthew does the shopping, the paperwork and the follow-up for you.",
    specialties: ['Life Insurance', 'Mortgage Protection', 'Annuities', 'IUL Structuring'],
    quote: '"My job isn\'t to sell you a policy. It\'s to make sure your family is protected no matter what happens."',
    social: { linkedin: '#', phone: 'tel:9545430853' },
  },
  {
    name: 'Justin Brabant',
    title: 'Licensed Broker',
    npn: '22223194',
    image: 'https://media.base44.com/images/public/68c1ca7c80a1472f1eb4424c/b61dc8d67_image.png',
    objectPosition: 'object-top',
    bg: '#E8EFF6',
    bio: "Justin is a licensed insurance broker based out of New York, bringing a sharp, client-focused approach to every consultation. Whether you're protecting your family with life insurance, planning for retirement, or securing your mortgage, Justin provides clear, honest guidance with no pressure — ever.",
    specialties: ['Life Insurance', 'Health Insurance', 'Mortgage Protection', 'Final Expense', 'Term Life'],
    quote: '"Great coverage shouldn\'t be complicated. I\'m here to make it simple and make sure you\'re truly protected."',
    social: { phone: 'tel:8633801008' },
  },
];

const VALUES = [
  { title: 'Independent', desc: 'We represent you, not any insurance company. Zero quotas, zero carrier bias — ever.' },
  { title: 'Multi-State Licensed', desc: 'A multi-state licensed independent brokerage. We confirm we can place coverage in your state before you apply.' },
  { title: 'Client-First Always', desc: 'We build long-term relationships, not one-time transactions. Your family\'s future is our priority.' },
  { title: 'No Hidden Fees', desc: 'Our brokerage fee is paid entirely by the carrier. Our service to you is always 100% free.' },
];

const MILESTONES = [
  { value: '500+', label: 'Families Protected' },
  { value: '15+', label: 'Years Combined Experience' },
  { value: '15', label: 'Carrier Relationships' },
  { value: '20770864', label: 'National Producer Number' },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">

      <section className="relative py-20 md:py-24 text-white" style={{ background: NAVY }}>
        <div className="relative max-w-3xl mx-auto px-4 text-center">
          <p className="section-kicker" style={{ color: '#C5D4E4' }}>Our Story</p>
          <h1 className="text-4xl md:text-6xl font-medium mb-6 leading-tight text-white">
            We work for you.
            <br />
            Not the carrier.
          </h1>
          <p className="text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            LifeHealthInc is an independent brokerage built on one principle: every client deserves honest, unbiased advice from a licensed professional who puts their interests first — always.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center mt-10">
            <Button asChild size="lg" className="font-semibold px-8 rounded-md"
              style={{ background: BLUE, color: '#FFFFFF' }}>
              <Link to={createPageUrl("Book")}>
                <Calendar className="w-5 h-5 mr-2" /> Book a Free Consultation
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="font-semibold px-8 rounded-md"
              style={{ borderColor: 'rgba(255,255,255,0.4)', color: '#FFFFFF', background: 'transparent' }}>
              <a href="tel:9545430853">
                <Phone className="w-5 h-5 mr-2" /> (954) 543-0853
              </a>
            </Button>
          </div>
        </div>
      </section>

      <section className="py-12 bg-white" style={{ borderBottom: `1px solid ${HAIRLINE}` }}>
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {MILESTONES.map(({ value, label }) => (
            <div key={label}>
              <p className="font-display text-3xl md:text-4xl font-medium tabular" style={{ color: NAVY, fontVariantNumeric: 'tabular-nums' }}>{value}</p>
              <p className="text-sm mt-1" style={{ color: SLATE }}>{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-20 md:py-24" style={{ background: PAPER }}>
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <p className="section-kicker">The Team</p>
            <h2 className="text-4xl font-medium mb-4" style={{ color: NAVY }}>Your Licensed Brokers</h2>
            <p className="text-lg max-w-xl mx-auto" style={{ color: SLATE }}>
              Dedicated professionals. One shared mission — protecting your family's future.
            </p>
          </div>

          <div className="space-y-20">
            {TEAM.map(({ name, title, npn, image, objectPosition, bg, bio, specialties, quote }, idx) => (
              <div key={name}
                className={`flex flex-col ${idx % 2 === 1 ? 'md:flex-row-reverse' : 'md:flex-row'} gap-12 items-center`}>

                <div className="w-full md:w-2/5 flex-shrink-0">
                  <div className="relative overflow-hidden border aspect-[4/5]"
                    style={{ background: bg || '#E8EFF6', borderColor: HAIRLINE }}>
                    <img src={image} alt={name}
                      className={`w-full h-full object-cover ${objectPosition}`} />
                    <div className="absolute bottom-4 left-4 px-3 py-1.5 text-xs font-semibold text-white"
                      style={{ background: NAVY }}>
                      NPN: {npn}
                    </div>
                  </div>
                </div>

                <div className="w-full md:w-3/5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] mb-2" style={{ color: BLUE }}>{title}</p>
                  <h3 className="text-3xl md:text-4xl font-medium mb-4" style={{ color: NAVY }}>{name}</h3>
                  <p className="leading-relaxed text-base mb-6" style={{ color: SLATE }}>{bio}</p>

                  <blockquote className="border-l-2 pl-4 mb-6 italic text-sm leading-relaxed"
                    style={{ borderColor: BLUE, color: SLATE }}>
                    {quote}
                  </blockquote>

                  <div className="mb-8">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] mb-3" style={{ color: NAVY }}>Specialties</p>
                    <div className="flex flex-wrap gap-2">
                      {specialties.map(s => (
                        <span key={s} className="px-3 py-1.5 text-xs font-medium border bg-white"
                          style={{ borderColor: HAIRLINE, color: NAVY }}>
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <Button asChild size="lg" className="font-semibold rounded-md"
                      style={{ background: BLUE, color: '#FFFFFF' }}>
                      <Link to={`/brokers/${name.toLowerCase().replace(/ /g, '-')}`}>
                        View {name.split(' ')[0]}'s Profile <ArrowRight className="w-4 h-4 ml-2" />
                      </Link>
                    </Button>
                    <Button asChild variant="outline" size="lg" className="font-semibold rounded-md"
                      style={{ borderColor: BLUE, color: BLUE }}>
                      <Link to={`/brokers/${name.toLowerCase().replace(/ /g, '-')}#schedule`}>
                        Book a Call
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="section-kicker">What We Stand For</p>
            <h2 className="text-4xl font-medium mb-3" style={{ color: NAVY }}>Our Core Values</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-0 border" style={{ borderColor: HAIRLINE }}>
            {VALUES.map(({ title, desc }) => (
              <div key={title} className="p-6 border-b sm:border-b-0 sm:border-r last:border-r-0 last:border-b-0" style={{ borderColor: HAIRLINE }}>
                <div className="h-px w-8 mb-4" style={{ background: BLUE }} />
                <h3 className="font-medium text-xl mb-2" style={{ color: NAVY }}>{title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: SLATE }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16" style={{ background: PAPER, borderTop: `1px solid ${HAIRLINE}` }}>
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="section-kicker">Where We Are</p>
          <h2 className="text-3xl font-medium mb-4" style={{ color: NAVY }}>Based in Florida. Multi-state licensed.</h2>
          <p className="mb-6" style={{ color: SLATE }}>We serve clients across our licensed states — in person, by phone, or via video call.</p>
          <div className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium border bg-white"
            style={{ borderColor: HAIRLINE, color: NAVY }}>
            <MapPin className="w-4 h-4" style={{ color: BLUE }} />
            18245 Paulson Dr Ste VP-2, #508 — Port Charlotte, FL 33954
          </div>
        </div>
      </section>

      <section className="py-20 text-center text-white" style={{ background: NAVY }}>
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-4xl font-medium mb-4 text-white">Ready to Get Protected?</h2>
          <p className="text-slate-300 mb-8 text-lg">
            No pressure. No jargon. Just honest advice from a licensed broker who's on your side.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild size="lg" className="font-semibold px-8 rounded-md"
              style={{ background: BLUE, color: '#FFFFFF' }}>
              <Link to={createPageUrl("Book")}>
                <Calendar className="w-5 h-5 mr-2" /> Book My Free Consultation
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="font-semibold px-8 rounded-md"
              style={{ borderColor: 'rgba(255,255,255,0.4)', color: '#FFFFFF', background: 'transparent' }}>
              <a href="tel:9545430853">
                <Phone className="w-5 h-5 mr-2" /> Call Us Now
              </a>
            </Button>
          </div>
        </div>
      </section>

    </div>
  );
}
