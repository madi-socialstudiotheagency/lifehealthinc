import { base44 } from '@/api/base44Client';
import { submitProtectedLead } from '@/lib/formGuard';

/**
 * Unified lead submission handler.
 * The Coolify lead-intake endpoint validates anti-spam checks, saves the lead,
 * and emails Matthew. Base44 is a best-effort CRM copy after the server accepts.
 */
export async function handleLeadSubmission(leadData) {
  try {
    const guarded = await submitProtectedLead(leadData.type || 'lead', leadData);
    if (!guarded.ok) return { success: false, error: guarded.message };

    let lead = null;
    try {
      lead = await base44.entities.Lead.create(leadData);
      try {
        await base44.functions.invoke('ghlSync', {
          leadId: lead.id,
          triggerWorkflow: true
        });
      } catch (ghlError) {
        console.error('GHL sync failed (non-critical):', ghlError);
      }
    } catch (crmError) {
      console.error('CRM copy failed (non-critical):', crmError);
    }

    return { success: true, lead };
  } catch (error) {
    console.error('Lead submission error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Direct GHL webhook submission (as backup/alternative method)
 */
export async function submitLeadToGHL(leadData) {
  const webhookUrl = window.GHL_WEBHOOK_URL || "https://services.leadconnectorhq.com/hooks/lJmzDmY0fD9lzFZWj5Lw/webhook-trigger/9d701892-b155-4cca-bd54-b9b58fe42879";
  
  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstName: leadData.firstName,
        lastName: leadData.lastName,
        email: leadData.email,
        phone: leadData.phone,
        source: leadData.type || 'website',
        productType: leadData.productType || 'life_insurance',
        city: leadData.city,
        state: leadData.state,
        ...leadData
      })
    });
  } catch (error) {
    console.error('GHL webhook submission failed:', error);
  }
}