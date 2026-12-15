// @ts-nocheck
import { submitLead } from '../api/leads';

export function createPageUrl(pageName) {
  return '/' + pageName.toLowerCase().replace(/ /g, '-');
}

// ———— Lead submission ——————————————————————————————————————————

/**
 * handleLeadSubmission
 * Called by forms that import from utils. Sends the lead to the server.
 */
export async function handleLeadSubmission(data) {
  let firstName = data.firstName || '';
  let lastName  = data.lastName  || '';
  const full = data.fullName || data.name || '';
  if (!firstName && full) {
    const parts = full.trim().split(/\s+/);
    firstName = parts[0] || '';
    lastName  = parts.slice(1).join(' ') || '';
  }
  return submitLead('Lead', {
    full_name:        (firstName + ' ' + lastName).trim(),
    first_name:       firstName,
    last_name:        lastName,
    email:            data.email            || '',
    phone:            data.phone            || '',
    state:            data.state            || '',
    source:           data.source           || 'Website Form',
    notes:            data.notes || data.message || '',
    product_interest: data.productInterest  || data.product_interest || '',
    company_name:     data.companyName      || data.company_name     || '',
    profession:       data.profession       || '',
    status:           'New',
  });
}
