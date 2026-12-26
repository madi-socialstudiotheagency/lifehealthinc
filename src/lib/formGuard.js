// Client helper for the signed form token, honeypot fields, and optional
// Cloudflare Turnstile. Tokens are fetched on page load so a real visitor
// never waits at submit time.

const state = {
  token: '',
  issuedAt: 0,
  honeypot: '',
  website: '',
  turnstile: '',
  minFillMs: 3000,
};

let pending = null;

export function setHoneypot(value) {
  state.honeypot = value;
}

export function setWebsiteTrap(value) {
  state.website = value;
}

export function setTurnstileToken(value) {
  state.turnstile = value || '';
}

export function getTurnstileSiteKey() {
  return import.meta.env.VITE_TURNSTILE_SITE_KEY || '';
}

export async function ensureFormToken() {
  const fresh = state.token && Date.now() - state.issuedAt < 3.5 * 60 * 60 * 1000;
  if (fresh) return state.token;
  if (pending) return pending;
  pending = (async () => {
    const res = await fetch('/.netlify/functions/form-token', { cache: 'no-store' });
    if (!res.ok) throw new Error('Could not start the form. Please refresh and try again.');
    const json = await res.json();
    state.token = json.token;
    state.issuedAt = Date.now();
    state.minFillMs = Number(json.minFillMs || 3000);
    return state.token;
  })();
  try {
    return await pending;
  } finally {
    pending = null;
  }
}

export async function getGuardFields() {
  const token = await ensureFormToken();
  const wait = state.minFillMs - (Date.now() - state.issuedAt);
  if (wait > 0) await new Promise((r) => setTimeout(r, wait + 25));
  return {
    formToken: token,
    'bot-field': state.honeypot,
    website: state.website,
    'cf-turnstile-response': state.turnstile,
  };
}

export async function submitProtectedLead(kind, data) {
  const guard = await getGuardFields();
  const res = await fetch('/.netlify/functions/lead-intake', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind, data: { ...data, ...guard }, sourceUrl: window.location.href, ...guard }),
  });
  const json = await res.json().catch(() => ({}));
  if (res.status === 400) {
    return { ok: false, message: json.error || 'Please check the form and try again.' };
  }
  if (!res.ok) {
    return { ok: false, message: 'We could not send your information. Please try again or call (954) 543-0853.' };
  }
  return { ok: true };
}
