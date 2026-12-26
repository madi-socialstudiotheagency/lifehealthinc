import { useState } from 'react';
import { X, UserPlus, CheckCircle2, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { base44 } from '@/api/base44Client';
import FormGuardFields from './FormGuardFields';
import { submitProtectedLead } from '@/lib/formGuard';

const GOLD = '#FFFFFF';
const DARK1 = '#0C2340';
const DARK2 = '#0F4C81';

export default function ReferralForm({ open, onClose }) {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    // Referrer info
    referrerName: '',
    referrerEmail: '',
    referrerPhone: '',
    // Referred person info
    refFirstName: '',
    refLastName: '',
    refPhone: '',
    refEmail: '',
    refCoverageType: '',
    notes: '',
    transactionalSmsConsent: false,
    marketingSmsConsent: false,
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const coverageTypes = [
    'Health Insurance',
    'Life Insurance',
    'Mortgage Protection',
    'Medicare',
    'Annuity / Retirement',
    'Final Expense',
    'Not Sure – Needs Review',
  ];

  const canSubmit = form.referrerName && form.referrerEmail && form.refFirstName && form.refPhone && form.refCoverageType;

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
    const guarded = await submitProtectedLead('referral', {
      firstName: form.refFirstName,
      lastName: form.refLastName,
      email: form.refEmail || form.referrerEmail,
      phone: form.refPhone,
      name: `${form.refFirstName} ${form.refLastName}`.trim(),
    });
    if (!guarded.ok) {
      setError(guarded.message);
      setLoading(false);
      return;
    }
    await base44.entities.Lead.create({
      firstName: form.refFirstName,
      lastName: form.refLastName,
      email: form.refEmail || `referral-${Date.now()}@noemail.lifehealthinc.org`,
      phone: form.refPhone,
      productType: form.refCoverageType === 'Health Insurance' ? 'health_insurance'
        : form.refCoverageType === 'Life Insurance' ? 'life_insurance'
        : form.refCoverageType === 'Mortgage Protection' ? 'mortgage_protection'
        : form.refCoverageType === 'Medicare' ? 'medicare'
        : form.refCoverageType === 'Annuity / Retirement' ? 'annuity'
        : form.refCoverageType === 'Final Expense' ? 'final_expense'
        : 'life_insurance',
      type: 'partnerForm',
      primaryInterest: `Referral from ${form.referrerName} (${form.referrerEmail}) – ${form.refCoverageType}`,
      notes: `REFERRAL\nReferred by: ${form.referrerName} | ${form.referrerEmail} | ${form.referrerPhone}\nCoverage requested: ${form.refCoverageType}\nNotes: ${form.notes}`,
      status: 'new',
      submissionDate: new Date().toISOString(),
    });
    setSubmitted(true);
    } catch (err) {
      console.error('Referral submit failed:', err);
      setError("We couldn't send that just now. Please try again, or call or text (954) 543-0853.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setForm({ referrerName: '', referrerEmail: '', referrerPhone: '', refFirstName: '', refLastName: '', refPhone: '', refEmail: '', refCoverageType: '', notes: '' });
    setSubmitted(false);
  };

  const isModal = open !== undefined;
  if (isModal && !open) return null;

  const fieldClass = "w-full min-h-[48px] px-4 py-3 rounded-xl text-white placeholder-slate-300 outline-none border border-white/20 focus:border-blue-400 transition-colors text-base";
  const labelClass = "mb-1.5 block text-[15px] font-semibold text-white";

  const formCard = (
      <div className={`w-full ${isModal ? 'max-w-lg my-4' : ''} rounded-2xl overflow-hidden shadow-2xl`}
        style={{ background: DARK1, border: `1px solid ${GOLD}30` }}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: `${GOLD}25` }}>
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5" style={{ color: GOLD }} />
            <span className="font-black text-white">Refer Someone for Coverage</span>
          </div>
          {isModal && (
            <button onClick={() => { onClose?.(); reset(); }} className="inline-flex min-h-[48px] items-center gap-1.5 text-white hover:text-white/90 transition-colors">
              <X className="w-5 h-5" />
              Close
            </button>
          )}
        </div>

        <div className="px-6 py-6">
          {submitted ? (
            <div className="text-center py-6">
              <CheckCircle2 className="w-14 h-14 mx-auto mb-4" style={{ color: '#10b981' }} />
              <h3 className="text-xl font-black text-white mb-2">Referral Submitted!</h3>
              <p className="text-[#F8F6F1] text-base mb-6 max-w-sm mx-auto">
                Thank you! A licensed broker will reach out to your referral within 24 hours. We appreciate you helping protect the people you care about.
              </p>
              <Button onClick={() => { onClose(); reset(); }} className="w-full font-bold rounded-xl"
                style={{ background: DARK2, color: '#FFFFFF' }}>
                Done
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              <FormGuardFields idPrefix="referral" />
              <p className="text-[15px] leading-relaxed text-[#F8F6F1]">
                Direct to Matthew — never sold to call centers.
              </p>

              {/* Your Info */}
              <div>
                <h4 className="text-[13px] font-bold uppercase tracking-[0.12em] mb-3 text-white">Your Information</h4>
                <div className="space-y-3">
                  <div>
                    <label htmlFor="referrer-name" className={labelClass}>Your full name</label>
                    <input id="referrer-name" placeholder="Your Full Name" value={form.referrerName} onChange={e => set('referrerName', e.target.value)}
                      className={fieldClass}
                      style={{ background: 'rgba(255,255,255,0.06)' }} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="referrer-email" className={labelClass}>Your email</label>
                      <input id="referrer-email" placeholder="Your Email" type="email" value={form.referrerEmail} onChange={e => set('referrerEmail', e.target.value)}
                        className={fieldClass}
                        style={{ background: 'rgba(255,255,255,0.06)' }} />
                    </div>
                    <div>
                      <label htmlFor="referrer-phone" className={labelClass}>Your phone</label>
                      <input id="referrer-phone" placeholder="Your Phone" type="tel" value={form.referrerPhone} onChange={e => set('referrerPhone', e.target.value)}
                        className={fieldClass}
                        style={{ background: 'rgba(255,255,255,0.06)' }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div className="h-px w-full" style={{ background: `linear-gradient(90deg, transparent, ${GOLD}30, transparent)` }} />

              {/* Referred Person Info */}
              <div>
                <h4 className="text-[13px] font-bold uppercase tracking-[0.12em] mb-3 text-white">Person You're Referring</h4>
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="ref-first-name" className={labelClass}>Their first name</label>
                      <input id="ref-first-name" placeholder="First Name" value={form.refFirstName} onChange={e => set('refFirstName', e.target.value)}
                        className={fieldClass}
                        style={{ background: 'rgba(255,255,255,0.06)' }} />
                    </div>
                    <div>
                      <label htmlFor="ref-last-name" className={labelClass}>Their last name</label>
                      <input id="ref-last-name" placeholder="Last Name" value={form.refLastName} onChange={e => set('refLastName', e.target.value)}
                        className={fieldClass}
                        style={{ background: 'rgba(255,255,255,0.06)' }} />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="ref-phone" className={labelClass}>Their phone</label>
                      <input id="ref-phone" placeholder="Their Phone" type="tel" value={form.refPhone} onChange={e => set('refPhone', e.target.value)}
                        className={fieldClass}
                        style={{ background: 'rgba(255,255,255,0.06)' }} />
                    </div>
                    <div>
                      <label htmlFor="ref-email" className={labelClass}>Their email (optional)</label>
                      <input id="ref-email" placeholder="Their Email (optional)" type="email" value={form.refEmail} onChange={e => set('refEmail', e.target.value)}
                        className={fieldClass}
                        style={{ background: 'rgba(255,255,255,0.06)' }} />
                    </div>
                  </div>

                  {/* Coverage type */}
                  <div>
                    <p className="text-[15px] font-semibold text-white mb-2">Coverage they need</p>
                    <div className="flex flex-wrap gap-2">
                      {coverageTypes.map(opt => (
                        <button key={opt} type="button" onClick={() => set('refCoverageType', opt)}
                          className="min-h-[48px] px-3 py-2 rounded-full text-[14px] font-semibold border transition-all"
                          style={{
                            borderColor: form.refCoverageType === opt ? GOLD : 'rgba(255,255,255,0.15)',
                            background: form.refCoverageType === opt ? `${GOLD}20` : 'rgba(255,255,255,0.04)',
                            color: form.refCoverageType === opt ? GOLD : '#F8F6F1'
                          }}>
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="ref-notes" className={labelClass}>Any additional notes (optional)</label>
                    <textarea id="ref-notes" placeholder="Any additional notes (optional)" rows={3} value={form.notes} onChange={e => set('notes', e.target.value)}
                      className="w-full px-4 py-3 rounded-xl text-white placeholder-slate-300 outline-none border border-white/20 focus:border-blue-400 transition-colors text-base resize-none"
                      style={{ background: 'rgba(255,255,255,0.06)' }} />
                  </div>
                </div>
              </div>

              {/* SMS Consent */}
              <div className="space-y-3 pt-2 border-t border-white/10">
                <div className="flex items-start gap-3">
                  <input type="checkbox" id="ref-trans-sms" checked={form.transactionalSmsConsent}
                    onChange={e => set('transactionalSmsConsent', e.target.checked)}
                    className="mt-0.5 flex-shrink-0 w-4 h-4 cursor-pointer" style={{ accentColor: GOLD }} />
                  <label htmlFor="ref-trans-sms" className="text-[14px] text-[#F8F6F1] leading-relaxed cursor-pointer">
                    By submitting, you authorize LIFEHEALTHINC LLC to text/call the number above for informational/transactional messages, possibly using automated means. Msg/data rates apply, msg frequency varies. Consent is not a condition of purchase. <a href="/terms" className="text-blue-400 underline">See terms</a>{' '}and{' '}<a href="/privacy" className="text-blue-400 underline">privacy policy</a>. Text HELP for help and STOP to unsubscribe.
                  </label>
                </div>
                <div className="flex items-start gap-3">
                  <input type="checkbox" id="ref-mkt-sms" checked={form.marketingSmsConsent}
                    onChange={e => set('marketingSmsConsent', e.target.checked)}
                    className="mt-0.5 flex-shrink-0 w-4 h-4 cursor-pointer" style={{ accentColor: GOLD }} />
                  <label htmlFor="ref-mkt-sms" className="text-[14px] text-[#F8F6F1] leading-relaxed cursor-pointer">
                    By submitting, you authorize LIFEHEALTHINC LLC to text/call the number above for promotional messages, possibly using automated means. Msg/data rates apply, msg frequency varies. Consent is not a condition of purchase. <a href="/terms" className="text-blue-400 underline">See terms</a>{' '}and{' '}<a href="/privacy" className="text-blue-400 underline">privacy policy</a>. Text HELP for help and STOP to unsubscribe.
                  </label>
                </div>
                <p className="text-[14px] text-[#F8F6F1] pl-1">SMS consent is not shared with third parties except as required to deliver messages (SMS providers).</p>
              </div>

              <p className="text-[14px] text-[#F8F6F1] leading-relaxed">By submitting, you confirm you have permission to share this person's contact information with a licensed insurance broker.</p>

              {error && <p className="text-sm text-red-300 mb-3 text-center">{error}</p>}
              <Button onClick={handleSubmit} disabled={!canSubmit || loading} className="w-full font-bold rounded-xl py-6 text-base"
                style={{ background: canSubmit ? DARK2 : 'rgba(255,255,255,0.1)', color: canSubmit ? '#FFFFFF' : '#64748b' }}>
                {loading ? 'Submitting…' : 'Submit Referral'} {!loading && <ChevronRight className="w-4 h-4 ml-1" />}
              </Button>
            </div>
          )}
        </div>
      </div>
  );

  if (!isModal) return formCard;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
      style={{ background: 'rgba(0,0,0,0.80)' }}
      onClick={e => e.target === e.currentTarget && (onClose?.(), reset())}>
      {formCard}
    </div>
  );
}