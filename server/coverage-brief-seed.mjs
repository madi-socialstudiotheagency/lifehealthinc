/** Seed Issue #1 for The Coverage Brief. Stored as a draft until Matthew publishes it. */

export const DEFAULT_SETTINGS = {
  fontPairing: 'editorial-classic',
  bodySize: 18,
};

export const FONT_PAIRINGS = {
  'editorial-classic': {
    id: 'editorial-classic',
    label: 'Editorial Classic',
    heading: 'Newsreader',
    body: 'Plus Jakarta Sans',
  },
  'modern-private-client': {
    id: 'modern-private-client',
    label: 'Modern Private-Client',
    heading: 'Playfair Display',
    body: 'Inter',
  },
  'warm-readable-serif': {
    id: 'warm-readable-serif',
    label: 'Warm Readable Serif',
    heading: 'Lora',
    body: 'Source Sans 3',
  },
  'ultra-clear-senior': {
    id: 'ultra-clear-senior',
    label: 'Ultra-Clear Senior Reader',
    heading: 'Merriweather',
    body: 'Open Sans',
  },
};

export const BODY_SIZES = [17, 18, 19];
export const CATEGORIES = ['Health', 'Life', 'Medicare', 'Annuities'];

export const SEED_ISSUE = {
  slug: '2026-12-27-three-coverage-checks-before-january-1',
  issueNumber: 1,
  title: 'Three Coverage Checks Before January 1',
  subtitle:
    'A calm year-end review of your doctors, prescriptions, beneficiaries, and the dates your coverage renews or drafts.',
  publishedAt: '2026-12-27',
  category: 'Medicare',
  readTime: '5 min read',
  status: 'draft',
  keyTakeaways: [
    'Confirm that your doctors, hospitals, and prescriptions are still covered on the plan you will have in 2027.',
    'Read the beneficiary names on your life insurance and annuity contracts and make sure they still match your wishes.',
    'Write down each policy’s renewal date and any automatic draft date so a January payment does not catch you off guard.',
  ],
  sections: [
    {
      heading: 'Why these three checks matter this week',
      paragraphs: [
        'January 1 is when many health plans, Medicare plans, and prescription lists start a new year. A doctor who was easy to see in 2026 may sit outside the network in 2027. A medicine that was covered last month may need a new approval. None of that is a reason to panic. It is a reason to look, while there is still time to ask a clear question.',
        'The same quiet review helps with life insurance and annuities. The people named to receive money, and the dates a premium leaves your account, should match what you believe is true today. A few notes on paper can spare your family a hard surprise later.',
      ],
    },
    {
      heading: 'Check 1: Doctors and prescriptions for 2027',
      paragraphs: [
        'Start with the people and medicines you actually use. Write down your primary doctor, any specialists you see, the hospital you prefer, and every prescription you fill, including the dose.',
        'Then compare that list with the 2027 plan you will have on January 1. You can call the doctor’s office and ask, “Are you in-network for my 2027 plan?” You can call the pharmacy and ask whether each medicine is still on the plan’s drug list, and whether a prior approval is required. If you have a member portal, the 2027 directory and formulary are usually posted there.',
        'If a doctor or medicine is no longer covered, do not guess. Call the number on your insurance card, or call Matthew, and ask what your options are before you skip a visit or a refill. Plan rules vary by carrier, county, and state.',
      ],
    },
    {
      heading: 'Check 2: Beneficiary designations on life and annuity policies',
      paragraphs: [
        'A beneficiary is the person or trust named to receive the policy’s money. Life changes — a marriage, a divorce, a death, a new grandchild — and the form on file does not update itself.',
        'Find each life insurance policy and each annuity. Look at the primary beneficiary and the contingent beneficiary, which is the backup if the first person cannot receive the money. Confirm the legal names, and confirm that a former spouse or a deceased relative is not still listed by mistake.',
        'If a name needs to change, use the carrier’s official beneficiary form. A will does not always override the name on the policy. This note is educational only. For estate or legal questions, speak with a qualified attorney. Matthew can help you request the right form from the carrier.',
      ],
    },
    {
      heading: 'Check 3: Renewal dates and draft dates',
      paragraphs: [
        'Every policy has dates that matter. A health plan may renew on January 1. A Medicare plan may start new cost-sharing on that same day. A life policy or annuity may draft a premium on a set day each month or each year.',
        'Make one list: the name of the policy, the carrier, the renewal date, the draft date, and the account the payment comes from. If a card expired, or if you changed banks, update the payment method before the next draft. A missed premium can put coverage at risk, and the rules for catching up vary by contract.',
        'Keep the list with your insurance cards. If a date is unclear, call the carrier or call Matthew and ask them to read the date back to you.',
      ],
    },
    {
      heading: 'If something looks off',
      paragraphs: [
        'You do not need to solve every question today. You do need a clear next step. If a doctor is out of network, a prescription needs approval, a beneficiary looks wrong, or a draft date is coming up, write down what you found and who you spoke with.',
        'Matthew Anderson can walk through the paperwork with you in plain English. Call (954) 543-0853, send a text, or book a free call. Bring your cards and your list. The goal is simple: you should know what you have before the new year begins.',
      ],
    },
  ],
};

export function sectionsToMarkdown(sections = []) {
  return sections
    .map((section) => `## ${section.heading}\n\n${(section.paragraphs || []).join('\n\n')}`)
    .join('\n\n');
}

export function markdownToSections(markdown = '') {
  const text = String(markdown || '').replace(/\r\n/g, '\n').trim();
  if (!text) return [];
  const chunks = text.split(/^##\s+/m).map((chunk) => chunk.trim()).filter(Boolean);
  if (!text.startsWith('##') && chunks.length === 1) {
    return [{ heading: 'The Brief', paragraphs: splitParagraphs(chunks[0]) }];
  }
  return chunks.map((chunk) => {
    const newline = chunk.indexOf('\n');
    const heading = (newline === -1 ? chunk : chunk.slice(0, newline)).trim() || 'Section';
    const body = newline === -1 ? '' : chunk.slice(newline + 1);
    return { heading, paragraphs: splitParagraphs(body) };
  });
}

function splitParagraphs(text) {
  return String(text || '')
    .split(/\n\s*\n/)
    .map((part) => part.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

export function withMarkdown(issue) {
  return {
    ...issue,
    bodyMarkdown: issue.bodyMarkdown || sectionsToMarkdown(issue.sections),
  };
}
