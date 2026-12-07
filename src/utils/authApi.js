/**
 * Frontend authentication & synced-progress client backed by Rust Argon2id + HttpOnly cookies.
 */

import { getCppLabBaseUrl } from "./cppLabApi.js";

const SESSION_TOKEN_KEY = "algolingo_session_token";

export function authApiUrl(path) {
  const base = getCppLabBaseUrl();
  if (!base) return path;
  if (base.endsWith("/api/cpp")) {
    return base.slice(0, -"/api/cpp".length) + path;
  }
  return base.replace(/\/+$/, "") + path;
}

export function getAuthToken() {
  try {
    return (typeof window !== "undefined" && window.sessionStorage.getItem(SESSION_TOKEN_KEY)) || "";
  } catch {
    return "";
  }
}

export function setAuthToken(tok) {
  try {
    if (typeof window !== "undefined") {
      if (tok) window.sessionStorage.setItem(SESSION_TOKEN_KEY, tok);
      else window.sessionStorage.removeItem(SESSION_TOKEN_KEY);
    }
  } catch {}
}

export function clearAuthToken() {
  setAuthToken("");
}

export function authHeaders(extra = {}) {
  const tok = getAuthToken();
  return {
    "Content-Type": "application/json",
    ...(tok ? { Authorization: `Bearer ${tok}` } : {}),
    ...extra,
  };
}

async function parseJsonSafe(res) {
  try {
    return await res.json();
  } catch {
    return {};
  }
}

export async function authMe() {
  try {
    const res = await fetch(authApiUrl("/api/auth/me"), {
      method: "GET",
      credentials: "include",
      headers: authHeaders(),
    });
    if (res.status === 429 || res.status >= 500) {
      return { ok: false, offline: true, authenticated: false, user: null, aiAuthorized: false, isAdmin: false };
    }
    const data = await parseJsonSafe(res);
    if (!res.ok) {
      return { ok: false, authenticated: false, user: null, aiAuthorized: false, isAdmin: false };
    }
    if (!data?.authenticated) clearAuthToken();
    return data;
  } catch (err) {
    return {
      ok: false,
      offline: true,
      authenticated: false,
      user: null,
      aiAuthorized: false,
      isAdmin: false,
      error: err?.message || "Auth service unreachable",
    };
  }
}

export async function authRegister({ name, email, password }) {
  const res = await fetch(authApiUrl("/api/auth/register"), {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok || !data?.ok || !data?.user) {
    const err = new Error(data?.error || `Registration failed (HTTP ${res.status})`);
    err.code = data?.code || `HTTP_${res.status}`;
    throw err;
  }
  if (data.token) setAuthToken(data.token);
  return data;
}

export async function authLogin({ email, password }) {
  const res = await fetch(authApiUrl("/api/auth/login"), {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok || !data?.ok || !data?.user) {
    const err = new Error(data?.error || `Sign-in failed (HTTP ${res.status})`);
    err.code = data?.code || `HTTP_${res.status}`;
    throw err;
  }
  if (data.token) setAuthToken(data.token);
  return data;
}

export async function authLogout() {
  try {
    await fetch(authApiUrl("/api/auth/logout"), {
      method: "POST",
      credentials: "include",
      headers: authHeaders(),
    });
  } catch {}
  clearAuthToken();
}

export async function authUpdateProfile({ name }) {
  const res = await fetch(authApiUrl("/api/auth/profile"), {
    method: "PATCH",
    credentials: "include",
    headers: authHeaders(),
    body: JSON.stringify({ name }),
  });
  const data = await parseJsonSafe(res);
  if (res.status === 401) clearAuthToken();
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || `Profile update failed (HTTP ${res.status})`);
  }
  return data;
}

export async function authChangePassword({ currentPassword, newPassword }) {
  const res = await fetch(authApiUrl("/api/auth/change-password"), {
    method: "POST",
    credentials: "include",
    headers: authHeaders(),
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok || !data?.ok) {
    const err = new Error(data?.error || `Password update failed (HTTP ${res.status})`);
    err.code = data?.code || `HTTP_${res.status}`;
    throw err;
  }
  return data;
}

export async function authLoadProgress() {
  try {
    const res = await fetch(authApiUrl("/api/auth/progress"), {
      method: "GET",
      credentials: "include",
      headers: authHeaders(),
    });
    if (res.status === 401) clearAuthToken();
    if (!res.ok) return null;
    const data = await parseJsonSafe(res);
    return data?.ok ? data : null;
  } catch {
    return null;
  }
}

export async function authSaveProgress(progress, updatedAt = Date.now()) {
  try {
    const res = await fetch(authApiUrl("/api/auth/progress"), {
      method: "PUT",
      credentials: "include",
      headers: authHeaders(),
      body: JSON.stringify({ progress, updatedAt }),
    });
    if (res.status === 401) clearAuthToken();
    return res.ok;
  } catch {
    return false;
  }
}

export async function adminListAccounts(extraHeaders = {}) {
  const res = await fetch(authApiUrl("/api/admin/accounts"), {
    method: "GET",
    credentials: "include",
    headers: authHeaders(extraHeaders),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || `Failed to load accounts (HTTP ${res.status})`);
  }
  return data;
}

export async function adminUpdateAccount(id, patch, extraHeaders = {}) {
  const enc = encodeURIComponent(id);
  const res = await fetch(authApiUrl(`/api/admin/accounts/${enc}`), {
    method: "PATCH",
    credentials: "include",
    headers: authHeaders(extraHeaders),
    body: JSON.stringify(patch),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || `Failed to update account (HTTP ${res.status})`);
  }
  return data;
}

export async function adminResetAccountPassword(id, newPassword, extraHeaders = {}) {
  const enc = encodeURIComponent(id);
  const res = await fetch(authApiUrl(`/api/admin/accounts/${enc}/reset-password`), {
    method: "POST",
    credentials: "include",
    headers: authHeaders(extraHeaders),
    body: JSON.stringify({ newPassword }),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || `Failed to reset password (HTTP ${res.status})`);
  }
  return data;
}
