const TOKEN_KEYS = { admin: 'admin_token', shop: 'shop_token' };

export function getToken(kind = 'admin') {
  return localStorage.getItem(TOKEN_KEYS[kind]) || '';
}

export function setToken(kind, token) {
  if (token) localStorage.setItem(TOKEN_KEYS[kind], token);
  else localStorage.removeItem(TOKEN_KEYS[kind]);
}

export function getAppId() {
  return localStorage.getItem('shop_appId') || '';
}

export function setAppId(appId) {
  if (appId) localStorage.setItem('shop_appId', appId);
  else localStorage.removeItem('shop_appId');
}

// GitHub Pages 等纯静态环境下没有后端，自动启用浏览器内 Mock API；
// 本地开发/部署时走真实 Express 服务，也可用 ?mock=1 强制体验 Mock。
export const USE_MOCK =
  typeof window !== 'undefined' &&
  (window.location.hostname.endsWith('github.io') ||
    new URLSearchParams(window.location.search).has('mock'));

let mockPromise = null;
function loadMock() {
  if (!mockPromise) mockPromise = import('./mockApi.js');
  return mockPromise;
}

function buildHeaders(kind, hasBody) {
  const headers = {};
  const token = getToken(kind);
  if (token) headers.Authorization = `Bearer ${token}`;
  if (hasBody) headers['Content-Type'] = 'application/json';
  return headers;
}

export async function api(path, { method = 'GET', body, kind = 'admin' } = {}) {
  const headers = buildHeaders(kind, body !== undefined);
  if (USE_MOCK) {
    const mod = await loadMock();
    return mod.mockRequest(path, { method, body, headers });
  }
  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });
  if (!res.ok) {
    let message = `请求失败（${res.status}）`;
    try {
      const data = await res.json();
      if (data?.message) message = data.message;
    } catch {
      /* ignore */
    }
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) return res.json();
  return res.text();
}

export async function downloadFile(path, filename, kind = 'admin') {
  let blob;
  if (USE_MOCK) {
    const mod = await loadMock();
    const text = await mod.mockRequest(path, { headers: buildHeaders(kind, false) });
    blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
  } else {
    const res = await fetch(`/api${path}`, { headers: buildHeaders(kind, false) });
    if (!res.ok) throw new Error('导出失败');
    blob = await res.blob();
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export const shopApi = (path, options = {}) => api(path, { ...options, kind: 'shop' });
