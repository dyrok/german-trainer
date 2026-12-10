/**
 * Frontend client for the server-side NVIDIA NIM AI Mentor gateway
 * and Admin Email Allowlist API (never stores NIM API keys in the browser).
 */

import { getCppLabBaseUrl } from "./cppLabApi.js";
import { getAuthToken } from "./authApi.js";

const NIM_MODEL_KEY = "algolingo_nim_model";
const ADMIN_TOKEN_KEY = "algolingo_admin_token";

export const NIM_MODELS = [
  { id: "nvidia/nemotron-3.5-bolt-e4b", label: "Nemotron 3.5 Bolt", sub: "Default · Instant plain-English mentor" },
  { id: "nvidia/nemotron-3-ultra-550b-a55b", label: "Nemotron 3 Ultra 550B", sub: "Deep DSA & LeetCode reasoning" },
  { id: "minimaxai/minimax-m3.1-flash", label: "MiniMax M3.1 Flash", sub: "Fast step-by-step tutor" },
  { id: "mistralai/mistral-large-4-1t-a52b", label: "Mistral Large 4 (1T)", sub: "Deep algorithm analysis" },
  { id: "stepfun-ai/step-5-preview", label: "Step-5 Preview", sub: "Guided debugging reasoning" },
];

export const DEFAULT_NIM_MODEL = "nvidia/nemotron-3.5-bolt-e4b";

export function apiUrl(path) {
  const base = getCppLabBaseUrl();
  if (!base) return path; // Proxied in Vite dev or same-origin host
  if (base.endsWith("/api/cpp")) {
    return base.slice(0, -"/api/cpp".length) + path;
  }
  return base.replace(/\/+$/, "") + path;
}

export function loadNimModel() {
  try {
    const saved = typeof window !== "undefined" ? window.localStorage.getItem(NIM_MODEL_KEY) : "";
    if (saved && NIM_MODELS.some((m) => m.id === saved)) return saved;
  } catch {}
  return DEFAULT_NIM_MODEL;
}

export function saveNimModel(modelId) {
  try {
    if (typeof window !== "undefined" && modelId) {
      window.localStorage.setItem(NIM_MODEL_KEY, modelId);
    }
  } catch {}
}

export function getAdminToken() {
  try {
    return (typeof window !== "undefined" && window.sessionStorage.getItem(ADMIN_TOKEN_KEY)) || "";
  } catch {
    return "";
  }
}

export function setAdminToken(tok) {
  try {
    if (typeof window !== "undefined") {
      if (tok) window.sessionStorage.setItem(ADMIN_TOKEN_KEY, tok);
      else window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    }
  } catch {}
}

export function clearAdminToken() {
  setAdminToken("");
}

export async function checkAiAccess() {
  try {
    const tok = getAuthToken();
    const res = await fetch(apiUrl("/api/ai/access"), {
      method: "GET",
      credentials: "include",
      headers: tok ? { Authorization: `Bearer ${tok}` } : {},
    });
    if (!res.ok) return { ok: false, authorized: false, error: `HTTP ${res.status}` };
    return await res.json();
  } catch (err) {
    return {
      ok: false,
      authorized: false,
      offline: true,
      error: err?.message || "AI gateway unreachable",
    };
  }
}

export async function aiMentorChat({
  messages,
  model,
  json = false,
  temperature = 0.35,
  maxTokens = 1024,
  tools,
  mode,
  appContext,
  attachments,
  signal,
} = {}) {
  const tok = getAuthToken();
  const res = await fetch(apiUrl("/api/ai/chat"), {
    method: "POST",
    credentials: "include",
    signal,
    headers: {
      "Content-Type": "application/json",
      ...(tok ? { Authorization: `Bearer ${tok}` } : {}),
    },
    body: JSON.stringify({
      model: model || loadNimModel(),
      messages,
      json,
      temperature,
      maxTokens,
      tools,
      ...(mode ? { mode } : {}),
      ...(appContext ? { appContext } : {}),
      ...(attachments?.length ? { attachments } : {}),
    }),
  });

  let data = null;
  try {
    data = await res.json();
  } catch {}

  if (!res.ok || !data?.ok) {
    const tooBig = res.status === 413 && !data?.error;
    const err = new Error(tooBig
      ? "That message is too large to send. Remove a file or image, or use smaller ones."
      : data?.error || `AI Mentor request failed (HTTP ${res.status})`);
    err.code = data?.code || `HTTP_${res.status}`;
    err.status = res.status;
    err.guarded = !!data?.guarded;
    err.category = data?.category || "";
    err.safeReply = data?.safeReply || "";
    throw err;
  }

  return data;
}

export async function adminLogin(email, passcode) {
  const res = await fetch(apiUrl("/api/admin/login"), {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: String(email || "").trim().toLowerCase(), passcode }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok || !data?.token) {
    throw new Error(data?.error || `Admin sign-in failed (HTTP ${res.status})`);
  }
  setAdminToken(data.token);
  return data;
}

export function adminHeaders() {
  const adminTok = getAdminToken();
  const sessionTok = getAuthToken();
  const bearer = adminTok || sessionTok;
  return {
    "Content-Type": "application/json",
    ...(bearer ? { Authorization: `Bearer ${bearer}` } : {}),
    ...(adminTok ? { "X-Admin-Token": adminTok } : {}),
  };
}

export async function adminListUsers() {
  const res = await fetch(apiUrl("/api/admin/users"), {
    credentials: "include",
    headers: adminHeaders(),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) clearAdminToken();
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || `Failed to load authorized users (HTTP ${res.status})`);
  }
  return data;
}

export async function adminAddUser({ email, name = "", plan = "free-pilot", note = "", active = true }) {
  const res = await fetch(apiUrl("/api/admin/users"), {
    method: "POST",
    credentials: "include",
    headers: adminHeaders(),
    body: JSON.stringify({ email, name, plan, note, active }),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) clearAdminToken();
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || `Failed to authorize user (HTTP ${res.status})`);
  }
  return data;
}

export async function adminUpdateUser(email, patch) {
  const enc = encodeURIComponent(String(email || "").trim().toLowerCase());
  const res = await fetch(apiUrl(`/api/admin/users/${enc}`), {
    method: "PATCH",
    credentials: "include",
    headers: adminHeaders(),
    body: JSON.stringify(patch),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) clearAdminToken();
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || `Failed to update user (HTTP ${res.status})`);
  }
  return data;
}

export async function adminRemoveUser(email) {
  const enc = encodeURIComponent(String(email || "").trim().toLowerCase());
  const res = await fetch(apiUrl(`/api/admin/users/${enc}`), {
    method: "DELETE",
    credentials: "include",
    headers: adminHeaders(),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) clearAdminToken();
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || `Failed to remove user (HTTP ${res.status})`);
  }
  return data;
}

export async function adminTestNim(model) {
  const res = await fetch(apiUrl("/api/admin/nim-test"), {
    method: "POST",
    credentials: "include",
    headers: adminHeaders(),
    body: JSON.stringify({ model: model || loadNimModel() }),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) clearAdminToken();
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || `NVIDIA NIM test failed (HTTP ${res.status})`);
  }
  return data;
}
