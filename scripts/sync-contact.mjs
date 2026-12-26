#!/usr/bin/env node
// Keep static HTML, public/seo.js, schema.org, email templates, and the vCard
// aligned with src/data/contact.js. Run after changing PUBLIC_PHONE_DIGITS.

import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import {
  PUBLIC_PHONE_DIGITS,
  PHONE_DISPLAY,
  PHONE_TEL,
  PHONE_E164,
  PHONE_SCHEMA,
  MATTHEW_NAME,
  MATTHEW_TITLE,
  MATTHEW_ORG,
  MATTHEW_EMAIL,
  SITE_URL,
  ADDRESS,
  ADDRESS_LINE,
  VCARD_PATH,
} from '../src/data/contact.js';

const DECOMMISSIONED_PHONE_PATTERNS = [
  '3152122835',
  '315-212-2835',
  '(315) 212-2835',
  '3058109498',
  '305-810-9498',
  '(305) 810-9498',
];

const ROOT = new URL('..', import.meta.url).pathname;
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', 'base44']);
const SKIP_FILES = new Set([
  join(ROOT, 'src', 'data', 'contact.js'),
  join(ROOT, 'scripts', 'sync-contact.mjs'),
]);
const TEXT_EXT = new Set(['.js', '.jsx', '.mjs', '.html', '.css', '.json', '.md', '.txt', '.xml', '.vcf']);

const CURRENT_VARIANTS = [
  PUBLIC_PHONE_DIGITS,
  `${PUBLIC_PHONE_DIGITS.slice(0, 3)}-${PUBLIC_PHONE_DIGITS.slice(3, 6)}-${PUBLIC_PHONE_DIGITS.slice(6)}`,
  PHONE_DISPLAY,
  PHONE_E164,
  PHONE_SCHEMA,
  `tel:${PUBLIC_PHONE_DIGITS}`,
  `sms:${PUBLIC_PHONE_DIGITS}`,
];

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, files);
    else if ((TEXT_EXT.has(extname(name).toLowerCase()) || name === 'seo.js') && !SKIP_FILES.has(full)) files.push(full);
  }
  return files;
}

function replaceAll(haystack, from, to) {
  return haystack.split(from).join(to);
}

function replacementFor(old) {
  if (old.startsWith('(') || old.includes('-')) return PHONE_DISPLAY;
  return PUBLIC_PHONE_DIGITS;
}

function syncFile(path) {
  let src = readFileSync(path, 'utf8');
  const original = src;
  for (const old of DECOMMISSIONED_PHONE_PATTERNS) {
    src = replaceAll(src, old, replacementFor(old));
  }
  // Normalize leftover formatted current-number variants that drifted.
  src = src.replace(/tel:\+?1?[-.\s]?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g, (match) => {
    const digits = match.replace(/\D/g, '').replace(/^1/, '');
    return digits === PUBLIC_PHONE_DIGITS ? PHONE_TEL : match;
  });
  if (src !== original) {
    writeFileSync(path, src);
    return true;
  }
  return false;
}

function writeVcard() {
  const vcf = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:Anderson;Matthew;;;`,
    `FN:${MATTHEW_NAME}`,
    `ORG:${MATTHEW_ORG}`,
    `TITLE:${MATTHEW_TITLE}`,
    `TEL;TYPE=CELL,VOICE:${PHONE_E164}`,
    `EMAIL;TYPE=INTERNET:${MATTHEW_EMAIL}`,
    `URL:${SITE_URL}`,
    `ADR;TYPE=WORK:;;${ADDRESS.street};${ADDRESS.city};${ADDRESS.region};${ADDRESS.postal};${ADDRESS.country}`,
    `NOTE:Call or text ${PHONE_DISPLAY}`,
    'END:VCARD',
    '',
  ].join('\n');
  writeFileSync(join(ROOT, 'public', 'matthew-anderson.vcf'), vcf);
}

function patchSeo() {
  const seoPath = join(ROOT, 'public', 'seo.js');
  let seo = readFileSync(seoPath, 'utf8');
  seo = seo.replace(/var PHONE = '[^']*';/, `var PHONE = '${PHONE_DISPLAY}';`);
  seo = seo.replace(/telephone: '[^']*'/, `telephone: '${PHONE_SCHEMA}'`);
  seo = seo.replace(
    /telephone: '\+1-\d{3}-\d{3}-\d{4}', email: 'matthew@lifehealthinc\.org'/,
    `telephone: '${PHONE_SCHEMA}', email: '${MATTHEW_EMAIL}'`,
  );
  seo = seo.replace(
    /d: 'Call [^']*'/,
    `d: 'Call ${PHONE_DISPLAY}, book a free consultation or meet us for coffee at our Miami Worldcenter office. Serving clients in all 50 states by phone and video.'`,
  );
  writeFileSync(seoPath, seo);
}

function patchPrerender() {
  const path = join(ROOT, 'scripts', 'prerender-meta.mjs');
  let src = readFileSync(path, 'utf8');
  src = src.replace(
    /BRAND, '[^']*', SITE/,
    `BRAND, '${PHONE_DISPLAY}', SITE`,
  );
  writeFileSync(path, src);
}

function patchEmailFooters() {
  const files = [
    join(ROOT, 'netlify', 'functions', 'submission-created.js'),
    join(ROOT, 'netlify', 'functions', 'approve.js'),
  ];
  for (const file of files) {
    let src = readFileSync(file, 'utf8');
    src = src.replace(
      /LifeHealthInc, [^.<]+FL \d{5}/g,
      `LifeHealthInc, ${ADDRESS_LINE}`,
    );
    if (!src.includes(PHONE_DISPLAY) && src.includes('Questions? Just reply to this email.')) {
      src = src.replace(
        'Questions? Just reply to this email. ',
        `Questions? Call or text ${PHONE_DISPLAY}, or reply to this email. `,
      );
      src = src.replace(
        'Questions? Just reply to this email.\\n',
        `Questions? Call or text ${PHONE_DISPLAY}, or reply to this email.\\n`,
      );
    } else {
      src = src.replace(/Call or text [^,]+,/g, `Call or text ${PHONE_DISPLAY},`);
    }
    writeFileSync(file, src);
  }
}

const changed = [];
for (const file of walk(ROOT)) {
  if (syncFile(file)) changed.push(file.replace(ROOT, ''));
}
writeVcard();
patchSeo();
patchPrerender();
patchEmailFooters();

const leftovers = [];
for (const file of walk(ROOT)) {
  const src = readFileSync(file, 'utf8');
  for (const old of DECOMMISSIONED_PHONE_PATTERNS) {
    if (src.includes(old)) leftovers.push(`${file.replace(ROOT, '')}: ${old}`);
  }
}

console.log(`sync-contact: phone ${PHONE_DISPLAY} (${PUBLIC_PHONE_DIGITS})`);
console.log(`sync-contact: wrote public${VCARD_PATH}`);
if (changed.length) console.log('sync-contact: updated\n  ' + changed.join('\n  '));
else console.log('sync-contact: no decommissioned numbers found');
if (leftovers.length) {
  console.error('sync-contact: leftover decommissioned numbers:\n  ' + leftovers.join('\n  '));
  process.exit(1);
}
console.log('sync-contact: current variants', CURRENT_VARIANTS.join(', '));
