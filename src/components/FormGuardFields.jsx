import { useEffect, useState } from 'react';
import { ensureFormToken, getTurnstileSiteKey, setHoneypot, setTurnstileToken, setWebsiteTrap } from '@/lib/formGuard';

const hidden = {
  position: 'absolute',
  left: '-10000px',
  top: 'auto',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
};

export default function FormGuardFields({ idPrefix = 'fg' }) {
  const [bot, setBot] = useState('');
  const [website, setWebsite] = useState('');
  const siteKey = getTurnstileSiteKey();

  useEffect(() => {
    ensureFormToken().catch(() => {});
  }, []);

  useEffect(() => {
    if (!siteKey) return undefined;
    const render = () => {
      if (!window.turnstile) return;
      const el = document.getElementById(idPrefix + '-turnstile');
      if (!el || el.dataset.rendered) return;
      el.dataset.rendered = '1';
      window.turnstile.render(el, {
        sitekey: siteKey,
        callback: (token) => setTurnstileToken(token),
        'expired-callback': () => setTurnstileToken(''),
      });
    };
    if (window.turnstile) {
      render();
      return undefined;
    }
    const existing = document.querySelector('script[data-lhi-turnstile]');
    if (existing) {
      existing.addEventListener('load', render);
      return () => existing.removeEventListener('load', render);
    }
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.dataset.lhiTurnstile = '1';
    script.addEventListener('load', render);
    document.head.appendChild(script);
    return undefined;
  }, [siteKey, idPrefix]);

  return (
    <div aria-hidden="true">
      <input
        type="text"
        name="bot-field"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={bot}
        onChange={(e) => { setBot(e.target.value); setHoneypot(e.target.value); }}
        style={hidden}
      />
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={website}
        onChange={(e) => { setWebsite(e.target.value); setWebsiteTrap(e.target.value); }}
        style={hidden}
      />
      {siteKey ? <div id={idPrefix + '-turnstile'} /> : null}
    </div>
  );
}
