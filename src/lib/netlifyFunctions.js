/**
 * POSTs JSON to a Netlify function, as the logged-in user when an access token is given
 * (public functions are called with `null`). On a non-2xx answer it throws an Error whose
 * `code` is the function's `{ error }` value (e.g. "FORBIDDEN"), or "REQUEST_FAILED", and
 * whose `status` is the HTTP status (0 when the request never got an answer); `body` is the
 * parsed error answer.
 */
export async function callFunction(name, accessToken, payload) {
  const headers = { 'Content-Type': 'application/json' };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  let res;
  try {
    res = await fetch(`/.netlify/functions/${name}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
  } catch {
    throw Object.assign(new Error('REQUEST_FAILED'), { code: 'REQUEST_FAILED', status: 0 });
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const code = body?.error;
    // `body` keeps any extra fields, e.g. the `index` of the order admin-sale-orders refused.
    throw Object.assign(new Error(code || 'REQUEST_FAILED'), { code: code || 'REQUEST_FAILED', status: res.status, body });
  }

  return res.json();
}
