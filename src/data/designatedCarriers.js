// Appointed carriers shown in the Designated carrier and plan search.
// Names come from the site's appointed lists in carriers.js, the homepage
// carrier strip, the annuities page, and the client portal list.
// Americo is excluded. Lincoln Financial is not on the site's appointed lists.

export const DESIGNATED_FILTERS = ['All', 'Life', 'Health', 'Medicare', 'Annuities'];

export const DESIGNATED_CARRIERS = [
  { name: 'Mutual of Omaha', lines: ['Term Life', 'Final Expense'], categories: ['Life'] },
  { name: 'Foresters Financial', lines: ['Term Life', 'Whole Life'], categories: ['Life'] },
  { name: 'National Life Group', lines: ['Term Life', 'IUL'], categories: ['Life'] },
  { name: 'Transamerica', lines: ['Term Life', 'Whole Life'], categories: ['Life'] },
  { name: 'American Amicable', lines: ['Final Expense'], categories: ['Life'] },
  { name: 'Fidelity Life', lines: ['Term Life'], categories: ['Life'] },
  { name: 'Pacific Life', lines: ['Term Life'], categories: ['Life'] },
  { name: 'Prudential', lines: ['Term Life'], categories: ['Life'] },
  { name: 'Corebridge Financial', lines: ['Term Life', 'Annuities'], categories: ['Life', 'Annuities'] },
  { name: 'Aflac', lines: ['Life', 'Supplemental'], categories: ['Life', 'Health'] },
  { name: 'Ethos', lines: ['Term Life'], categories: ['Life'] },
  { name: 'Lafayette Life', lines: ['Whole Life'], categories: ['Life'] },
  { name: 'Baltimore Life', lines: ['Life'], categories: ['Life'] },
  { name: 'F&G', lines: ['Annuities'], categories: ['Annuities'] },
  { name: 'Allianz', lines: ['Annuities'], categories: ['Annuities'] },
  { name: 'Athene', lines: ['Annuities'], categories: ['Annuities'] },
  { name: 'Allstate Health Solutions', lines: ['Private Health'], categories: ['Health'] },
  { name: 'Manhattan Life', lines: ['Private Health', 'Supplemental'], categories: ['Health'] },
  { name: 'UnitedHealthcare', lines: ['Health'], categories: ['Health'] },
  { name: 'Combined Insurance', lines: ['Supplemental'], categories: ['Health'] },
  { name: 'Philadelphia American Life', lines: ['Medicare'], categories: ['Medicare'] },
  { name: 'Aetna', lines: ['Medicare'], categories: ['Medicare'] },
];

export function carrierPlanLabel(carrier) {
  return carrier.lines.join(' · ');
}

export function matchesCarrier(carrier, query, filter) {
  if (filter !== 'All' && !carrier.categories.includes(filter)) return false;
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  const haystack = [carrier.name, ...carrier.lines, ...carrier.categories].join(' ').toLowerCase();
  return haystack.includes(needle);
}
