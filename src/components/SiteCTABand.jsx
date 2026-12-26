import { BLUE } from '@/lib/brand';

export default function SiteCTABand({ headline, subtext }) {
  return (
    <section className="py-12 text-center text-white" style={{ background: BLUE }}>
      <div className="max-w-3xl mx-auto px-4">
        <h2 className="font-display text-2xl md:text-3xl font-medium mb-2 text-white">{headline || 'Ready to protect what matters most?'}</h2>
        <p className="text-white/80 text-sm mb-6">{subtext || 'Apply online in minutes, or talk with Matthew and our team. Free, no pressure, no jargon.'}</p>
        <a
          href="tel:3057249840"
          className="inline-flex items-center gap-2 bg-white font-semibold text-sm px-7 py-3 rounded-md"
          style={{ color: BLUE }}
        >
          Call Now — (305) 724-9840
        </a>
      </div>
    </section>
  );
}
