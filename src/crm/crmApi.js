import { handleStaticApi } from './staticCrmFallback';

const TOKEN_KEY = 'quickupp_crm_token';
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
let forceStaticMode = false;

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

  if (forceStaticMode && !API_BASE) {
    return handleStaticApi(path, { ...opts, headers });
  }

  try {
    const targetUrl = API_BASE ? `${API_BASE}${path}` : path;
    const resp = await fetch(targetUrl, { ...opts, headers });
    const isBootstrapEndpoint =
      path.startsWith('/api/auth/') ||
      path === '/api/crm/catalog' ||
      path === '/api/public/enquiry' ||
      path === '/api/modules/M01/dashboard';
    if (!API_BASE && isBootstrapEndpoint && (resp.status === 404 || resp.status === 405)) {
      forceStaticMode = true;
      return handleStaticApi(path, { ...opts, headers });
    }
    return resp;
  } catch {
    if (!API_BASE) {
      forceStaticMode = true;
      return handleStaticApi(path, { ...opts, headers });
    }
    throw new Error('API request failed');
  }
}
