import { auth, isFirebaseEnabled } from './firebase.js';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

let activeDemoUid = 'demo-maya';

export function setActiveDemoUid(uid) {
  activeDemoUid = uid;
}

export function getActiveDemoUid() {
  return activeDemoUid;
}

async function buildHeaders(extraHeaders = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...extraHeaders,
  };

  if (isFirebaseEnabled && auth?.currentUser) {
    const token = await auth.currentUser.getIdToken();
    headers.Authorization = `Bearer ${token}`;
  } else {
    headers['x-demo-user'] = activeDemoUid;
  }

  return headers;
}

export async function apiRequest(path, options = {}) {
  const headers = await buildHeaders(options.headers);
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}
