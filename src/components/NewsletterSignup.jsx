import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Mail, CheckCircle, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { handleLeadSubmission, submitLeadToGHL } from './lead-submission-handler';
import FormGuardFields from './FormGuardFields';

export default function NewsletterSignup({ variant, onSuccess }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    consent: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');
  const fieldId = (name) => `newsletter-${variant || 'default'}-${name}`;
  const isBrief = variant === 'brief';
  const isFooter = variant === 'footer';

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email)) {
      setError('Please enter a valid email address');
      return;
    }
    
    if (!formData.consent) {
      setError('You must agree to receive emails');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      // 1. Save to Newsletter entity
      const newsletter = await base44.entities.Newsletter.create({
        name: formData.name.trim(),
        email: formData.email.trim(),
        consent: formData.consent,
        consentText: 'User agreed to receive emails from LifeHealthInc.',
        consentAt: new Date().toISOString(),
        source: isFooter ? 'footer' : variant === 'modal' ? 'hero-modal' : isBrief ? 'coverage-brief' : 'mid-page',
        ip: '', // Browser doesn't have direct access to IP
        status: 'subscribed'
      });

      // 2. Also create a Lead entry for GHL sync
      const nameParts = formData.name.trim().split(' ');
      const firstName = nameParts[0] || 'Newsletter';
      const lastName = nameParts.slice(1).join(' ') || 'Subscriber';

      const leadData = {
        firstName: firstName,
        lastName: lastName,
        email: formData.email.trim(),
        type: 'newsletter',
        productType: 'newsletter',
        consent: formData.consent,
        consentText: 'User agreed to receive emails from LifeHealthInc.',
        consentAt: new Date().toISOString(),
        submissionDate: new Date().toISOString(),
        status: 'new',
        notes: `Newsletter subscription from ${variant || 'website'}`
      };

      // 3. Use unified submission handler (saves to Base44 + syncs to GHL)
      await handleLeadSubmission(leadData);

      // 4. Also send direct webhook as backup
      submitLeadToGHL(leadData);

      // Success!
      setIsSuccess(true);
      
      // Call onSuccess callback if provided
      if (onSuccess) {
        onSuccess();
      }

      // Redirect to thank you page after 2 seconds
      setTimeout(() => {
        window.location.href = '/thank-you?type=newsletter';
      }, 2000);

    } catch (error) {
      console.error('Newsletter subscription error:', error);
      setError('Failed to subscribe. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
          <CheckCircle className="w-10 h-10 text-green-600" />
        </div>
        <h3 className="text-2xl font-bold mb-2" style={{ color: isFooter ? '#FFFFFF' : '#0C2340' }}>
          You're Subscribed!
        </h3>
        <p style={{ color: isFooter ? '#F4F6FA' : '#2B3D52' }}>
          Check your email for confirmation. Redirecting...
        </p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-4">
        <h3 className="text-xl font-bold mb-2" style={{ color: isFooter ? '#FFFFFF' : '#0C2340' }}>
          {isBrief ? 'Subscribe to The Coverage Brief' : 'Stay Informed with The Coverage Brief'}
        </h3>
        <p className="text-sm" style={{ color: isFooter ? '#F4F6FA' : '#2B3D52' }}>
          Plain-English daily guidance on life, health, Medicare, and retirement coverage from Matthew Anderson.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <FormGuardFields idPrefix={'newsletter-' + (variant || 'default')} />
        <div className="space-y-2">
          <Label htmlFor={fieldId('name')} style={{ color: isFooter ? '#F4F6FA' : '#0C2340' }}>
            Name (Optional)
          </Label>
          <Input
            id={fieldId('name')}
            type="text"
            placeholder="John Smith"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            disabled={isSubmitting}
            className={isFooter ? 'bg-white/10 border-white/20 text-white placeholder:text-slate-400' : ''}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={fieldId('email')} style={{ color: isFooter ? '#F4F6FA' : '#0C2340' }}>
            Email Address *
          </Label>
          <Input
            id={fieldId('email')}
            type="email"
            placeholder="you@example.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            disabled={isSubmitting}
            required
            className={isFooter ? 'bg-white/10 border-white/20 text-white placeholder:text-slate-400' : ''}
          />
        </div>

        <div className={`space-y-3 rounded-lg p-3 ${isFooter ? 'bg-white/10 border border-white/15' : 'bg-gray-50'}`}>
          <div className="flex items-start gap-3">
            <Checkbox
              id={fieldId('consent')}
              checked={formData.consent}
              onCheckedChange={(checked) => setFormData({ ...formData, consent: checked })}
              disabled={isSubmitting}
            />
            <Label
              htmlFor={fieldId('consent')}
              className="text-[14px] leading-relaxed cursor-pointer"
              style={{ color: isFooter ? '#F4F6FA' : '#0C2340' }}
            >
              I agree to receive emails from LifeHealthInc with insurance tips, updates, and exclusive offers. Consent is not a condition of service. See our <a href="/terms" className={isFooter ? 'text-blue-200 underline' : 'text-blue-600 underline hover:text-blue-800'}>Terms</a>{'  '}and{'  '}<a href="/privacy" className={isFooter ? 'text-blue-200 underline' : 'text-blue-600 underline hover:text-blue-800'}>Privacy Policy</a>.
            </Label>
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-600">{error}</p>
        )}

        <Button
          type="submit"
          disabled={isSubmitting || !formData.consent}
          className="w-full"
          style={{ backgroundColor: '#0F4C81', color: '#FFFFFF' }}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
              Subscribing...
            </>
          ) : (
            <>
              <Mail className="w-4 h-4 mr-2" />
              Subscribe
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
