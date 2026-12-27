export const COVERAGE_BRIEF_CATEGORIES = ['All', 'Health', 'Life', 'Medicare', 'Annuities'];
export const COVERAGE_BRIEF_ISSUE_CATEGORIES = ['Health', 'Life', 'Medicare', 'Annuities'];

export const COVERAGE_BRIEF_DISCLAIMER =
  'Educational overview only — not legal, tax, or individualized coverage advice. Plan availability and terms vary by state and carrier.';

export const DEFAULT_COVERAGE_BRIEF_SETTINGS = {
  fontPairing: 'editorial-classic',
  bodySize: 18,
};

export const FONT_PAIRINGS = {
  'editorial-classic': {
    id: 'editorial-classic',
    label: 'Editorial Classic',
    hint: 'Newsreader + Plus Jakarta Sans',
    heading: "'Newsreader', Georgia, 'Times New Roman', serif",
    body: "'Plus Jakarta Sans', system-ui, sans-serif",
  },
  'modern-private-client': {
    id: 'modern-private-client',
    label: 'Modern Private-Client',
    hint: 'Playfair Display + Inter',
    heading: "'Playfair Display', Georgia, serif",
    body: "'Inter', system-ui, sans-serif",
  },
  'warm-readable-serif': {
    id: 'warm-readable-serif',
    label: 'Warm Readable Serif',
    hint: 'Lora + Source Sans 3',
    heading: "'Lora', Georgia, serif",
    body: "'Source Sans 3', system-ui, sans-serif",
  },
  'ultra-clear-senior': {
    id: 'ultra-clear-senior',
    label: 'Ultra-Clear Senior Reader',
    hint: 'Merriweather + Open Sans',
    heading: "'Merriweather', Georgia, serif",
    body: "'Open Sans', system-ui, sans-serif",
  },
};

export const BODY_SIZES = [17, 18, 19];

export function pairingFor(settings) {
  return FONT_PAIRINGS[settings?.fontPairing] || FONT_PAIRINGS['editorial-classic'];
}

export function formatCoverageBriefDate(isoDate) {
  if (!isoDate) return '';
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function sectionsToMarkdown(sections = []) {
  return sections
    .map((section) => `## ${section.heading}\n\n${(section.paragraphs || []).join('\n\n')}`)
    .join('\n\n');
}

export function markdownToSections(markdown = '') {
  const text = String(markdown || '').replace(/\r\n/g, '\n').trim();
  if (!text) return [];
  const startsWithHeading = /^##\s+/m.test(text);
  const chunks = text.split(/^##\s+/m).map((chunk) => chunk.trim()).filter(Boolean);
  if (!startsWithHeading) {
    return [{ heading: 'The Brief', paragraphs: splitParagraphs(text) }];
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

export function sortCoverageBriefIssues(issues = []) {
  return [...issues].sort((a, b) => {
    if (a.publishedAt === b.publishedAt) return (b.issueNumber || 0) - (a.issueNumber || 0);
    return a.publishedAt < b.publishedAt ? 1 : -1;
  });
}

export async function fetchPublicCoverageBrief() {
  const res = await fetch('/api/coverage-brief/public', { cache: 'no-store' });
  if (!res.ok) throw new Error('Could not load The Coverage Brief');
  const data = await res.json();
  return {
    settings: { ...DEFAULT_COVERAGE_BRIEF_SETTINGS, ...(data.settings || {}) },
    issues: sortCoverageBriefIssues(data.issues || []),
  };
}

export async function coverageBriefAdmin(path, options = {}) {
  const res = await fetch(path, {
    credentials: 'include',
    cache: 'no-store',
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || 'Request failed');
    error.status = res.status;
    throw error;
  }
  return data;
}
