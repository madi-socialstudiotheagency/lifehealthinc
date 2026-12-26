import { Phone, Mail, MapPin, Clock, MessageSquare, Calendar, Download } from "lucide-react";
import ContactForm from "../components/ContactForm";
import SaveMatthewContact from "../components/SaveMatthewContact";
import { NAVY, BLUE, PAPER, HAIRLINE, SLATE, PORTRAIT, BOOKING_URL } from "@/lib/brand";

const hours = [
  { day: 'Monday – Friday', time: '9:00 AM – 6:00 PM EST' },
  { day: 'Saturday', time: '10:00 AM – 2:00 PM EST' },
  { day: 'Sunday', time: 'Closed' },
];

const actions = [
  { label: 'Call', value: '(954) 543-0853', href: 'tel:9545430853', icon: Phone },
  { label: 'Text', value: '(954) 543-0853', href: 'sms:9545430853', icon: MessageSquare },
  { label: 'Email', value: 'matthew@lifehealthinc.org', href: 'mailto:matthew@lifehealthinc.org', icon: Mail },
  { label: 'Book a call', value: 'Open Matthew\'s calendar', href: BOOKING_URL, icon: Calendar, external: true },
];

export default function ContactPage() {
  return (
    <div className="min-h-screen" style={{ background: PAPER }}>
      <section className="border-b" style={{ background: PAPER, borderColor: HAIRLINE }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <p className="section-kicker">Private advisor</p>
          <h1 className="text-4xl md:text-5xl font-medium mb-3" style={{ color: NAVY }}>
            Speak with Matthew
          </h1>
          <p className="text-base md:text-lg max-w-2xl leading-relaxed" style={{ color: SLATE }}>
            Call, text, or write directly. If you prefer a set time, book a call. A message through the form reaches the same desk.
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <aside className="lg:col-span-5 bg-white border" style={{ borderColor: HAIRLINE }}>
            <div className="p-3">
              <img
                src={PORTRAIT}
                alt="Matthew Anderson, Founder and Licensed Broker"
                className="w-full aspect-[4/5] object-cover object-top"
              />
            </div>
            <div className="px-6 pb-6">
              <p className="font-display text-2xl font-medium" style={{ color: NAVY }}>Matthew Anderson</p>
              <p className="text-[14px] font-semibold tracking-[0.04em] mt-1 mb-5" style={{ color: NAVY }}>
                Founder & Licensed Broker · NPN 20770864
              </p>

              <div className="divide-y" style={{ borderColor: HAIRLINE }}>
                {actions.map(({ label, value, href, icon: Icon, external }) => (
                  <a
                    key={label}
                    href={href}
                    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="flex items-center gap-3 py-3 hover:opacity-80"
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" style={{ color: BLUE }} />
                    <span className="min-w-0">
                      <span className="block text-[13px] uppercase tracking-[0.08em]" style={{ color: SLATE }}>{label}</span>
                      <span className="block text-[16px] font-semibold" style={{ color: NAVY }}>{value}</span>
                    </span>
                  </a>
                ))}
                <a href="/matthew-anderson.vcf" download="Matthew-Anderson-LifeHealthInc.vcf" className="flex items-center gap-3 py-3 hover:opacity-80">
                  <Download className="w-4 h-4 flex-shrink-0" style={{ color: BLUE }} />
                  <span>
                    <span className="block text-[13px] uppercase tracking-[0.08em]" style={{ color: SLATE }}>Save contact</span>
                    <span className="block text-[16px] font-semibold" style={{ color: NAVY }}>Save Contact Card</span>
                  </span>
                </a>
              </div>
              <div className="mt-5">
                <SaveMatthewContact
                  className="w-full rounded-md"
                  style={{ background: NAVY, color: '#FFFFFF' }}
                />
              </div>

              <div className="mt-6 pt-5 border-t" style={{ borderColor: HAIRLINE }}>
                <div className="flex items-start gap-3 mb-4">
                  <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: BLUE }} />
                  <p className="text-sm leading-relaxed" style={{ color: SLATE }}>
                    18245 Paulson Dr Ste VP-2, #508<br />
                    Port Charlotte, FL 33954
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: BLUE }} />
                  <div className="w-full space-y-1.5">
                    {hours.map(({ day, time }) => (
                      <div key={day} className="flex justify-between gap-4 text-sm">
                        <span style={{ color: SLATE }}>{day}</span>
                        <span className="font-medium tabular" style={{ color: NAVY }}>{time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </aside>

          <div className="lg:col-span-7">
            <ContactForm variant="concierge" />
          </div>
        </div>
      </div>
    </div>
  );
}
