// Delivers an intake submission to the Coolify form handler. The server checks
// the signed token, honeypot, validation, and rate limits before saving or emailing.

import { getGuardFields } from '@/lib/formGuard';

const encode = (obj) =>
  Object.keys(obj)
    .map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(obj[k] == null ? '' : obj[k]))
    .join('&');

export const makeReference = () => 'LHI-' + Date.now().toString(36).toUpperCase();

export async function submitIntake(fields) {
  try {
    const guard = await getGuardFields();
    const merged = {
      'form-name': 'lhi-intake',
      ...fields,
      ...guard,
      'bot-field': fields['bot-field'] || guard['bot-field'] || '',
    };
    const res = await fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: encode(merged),
    });
    if (res.status === 400) {
      const json = await res.json().catch(() => ({}));
      return { ok: false, message: json.error || 'Please check your phone number, email, and state, then try again.' };
    }
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return { ok: true, reference: fields.reference };
  } catch (err) {
    console.error('Intake submit failed:', err);
    return { ok: false, message: 'We could not send your application. Please check your connection and press Submit again.' };
  }
}
