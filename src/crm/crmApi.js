const TOKEN_KEY = 'quickupp_crm_token';

export function getToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setToken(tok) {
  try {
    if (tok) window.localStorage.setItem(TOKEN_KEY, tok);
  } catch {
    /* ignore */
  }
}

export function clearToken() {
  try {
    window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

export async function crmFetch(path, opts = {}) {
  const headers = { ...(opts.headers || {}) };
  if (opts.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  const tok = getToken();
  if (tok && !headers['Authorization']) {
    headers['Authorization'] = `Bearer ${tok}`;
  }
  return fetch(path, { ...opts, headers });
}
