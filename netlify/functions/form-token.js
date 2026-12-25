// Issues a short-lived HMAC form token. Browsers fetch this on page/form load
// and send it back with the submission. No Turnstile keys are required.
import { issueFormToken } from '../../server/anti-spam.mjs';

const json = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  body: JSON.stringify(body),
});

export const handler = async (event) => {
  if (event.httpMethod !== 'GET' && event.httpMethod !== 'POST') return json(405, { error: 'GET only' });
  try {
    const issued = await issueFormToken();
    return json(200, issued);
  } catch (err) {
    console.error('form-token error', err);
    return json(500, { error: 'token unavailable' });
  }
};
