/** Site-wide contact details for Matthew Anderson / LifeHealthInc.
 *  Change PUBLIC_PHONE_DIGITS here, then run `node scripts/sync-contact.mjs`
 *  so static HTML, SEO, schema.org, email templates, and the vCard stay in sync. */

export const PUBLIC_PHONE_DIGITS = '9545430853';

export const PHONE_DISPLAY = `(${PUBLIC_PHONE_DIGITS.slice(0, 3)}) ${PUBLIC_PHONE_DIGITS.slice(3, 6)}-${PUBLIC_PHONE_DIGITS.slice(6)}`;
export const PHONE_TEL = `tel:${PUBLIC_PHONE_DIGITS}`;
export const PHONE_SMS = `sms:${PUBLIC_PHONE_DIGITS}`;
export const PHONE_E164 = `+1${PUBLIC_PHONE_DIGITS}`;
export const PHONE_SCHEMA = `+1-${PUBLIC_PHONE_DIGITS.slice(0, 3)}-${PUBLIC_PHONE_DIGITS.slice(3, 6)}-${PUBLIC_PHONE_DIGITS.slice(6)}`;

export const MATTHEW_NAME = 'Matthew Anderson';
export const MATTHEW_TITLE = 'Founder & Licensed Broker';
export const FL_LICENSE = 'G017203';
export const MATTHEW_ORG = 'LifeHealthInc';
export const MATTHEW_EMAIL = 'matthew@lifehealthinc.org';
export const SITE_URL = 'https://lifehealthinc.org';
export const SITE_URL_WWW = 'https://www.lifehealthinc.org';
export const EDUCATED_AGENT_HANDLE = '@educatedinsuranceagent';
export const EDUCATED_AGENT_INSTAGRAM = 'https://www.instagram.com/educatedinsuranceagent/';

export const BOOKING_URL = 'https://calendar.app.google/PPHmKuDkzyVvjcxN9';
/** Embeddable Google Calendar appointment schedule (iframes cannot follow the short booking link). */
export const CALENDAR_EMBED_URL =
  'https://calendar.google.com/calendar/appointments/schedules/AcZssZ3HIQfT_n-IUvWsq-YGM6Ye1vljt7UGNqADlat84Pe75ILLNMjH1jVU2gy0oFG05tATaVTAwN67?gv=true';

export const ADDRESS = {
  street: '18245 Paulson Dr Ste VP-2, #508',
  city: 'Port Charlotte',
  region: 'FL',
  postal: '33954',
  country: 'USA',
};
export const ADDRESS_LINE = `${ADDRESS.street}, ${ADDRESS.city}, ${ADDRESS.region} ${ADDRESS.postal}`;

export const VCARD_PATH = '/matthew-anderson.vcf';
export const VCARD_FILENAME = 'Matthew-Anderson.vcf';
