import { submitLead } from '@/api/leads';

/**
 * Unified lead submission handler. Sends the lead to the LifeHealthInc server,
 * which saves it and emails Matthew. No third party is involved.
 */
export async function handleLeadSubmission(leadData) {
  try {
    const result = await submitLead('Lead', leadData);
    return { success: true, lead: result };
  } catch (error) {
    console.error('Lead submission error:', error);
    return { success: false, error: error.message };
  }
}
