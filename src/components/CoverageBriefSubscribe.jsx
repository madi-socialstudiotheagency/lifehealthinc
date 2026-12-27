import NewsletterSignup from '@/components/NewsletterSignup';
import { HAIRLINE, PAPER } from '@/lib/brand';

export default function CoverageBriefSubscribe() {
  return (
    <section
      className="rounded-md border bg-white p-5 sm:p-8"
      style={{ borderColor: HAIRLINE }}
      aria-label="Subscribe to The Coverage Brief"
    >
      <div className="rounded-md p-4 sm:p-5" style={{ background: PAPER }}>
        <NewsletterSignup variant="brief" />
      </div>
    </section>
  );
}
