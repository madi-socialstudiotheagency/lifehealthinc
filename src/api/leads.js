// All public forms send leads here. The server saves them, emails Matthew and
// filters out bots. There is no third party in this path.
export async function submitLead(kind, data) {
  const res = await fetch('/.netlify/functions/lead-intake', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind, data, sourceUrl: window.location.href }),
  });
  if (!res.ok) {
    let msg = '';
    try { msg = (await res.json()).error || ''; } catch { /* ignore */ }
    throw new Error(msg || 'Could not send your request (' + res.status + ')');
  }
  return res.json();
}
