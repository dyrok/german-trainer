/**
 * Admin UX Telemetry & Cursor Heatmap API client.
 * Reuses verified session / admin bearer auth helpers from aiMentorApi.js.
 */

import { adminHeaders, apiUrl, clearAdminToken } from "./aiMentorApi.js";

export async function adminFetchAnalytics({ screen = "all", device = "all" } = {}) {
  const qs = new URLSearchParams();
  if (screen && screen !== "all") qs.set("screen", screen);
  if (device && device !== "all") qs.set("device", device);
  const query = qs.toString() ? `?${qs.toString()}` : "";

  const res = await fetch(apiUrl(`/api/admin/analytics${query}`), {
    method: "GET",
    credentials: "include",
    headers: adminHeaders(),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) clearAdminToken();
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || `Failed to load UX analytics (HTTP ${res.status})`);
  }
  return data;
}

export async function adminClearAnalytics() {
  const res = await fetch(apiUrl("/api/admin/analytics"), {
    method: "DELETE",
    credentials: "include",
    headers: adminHeaders(),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) clearAdminToken();
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || `Failed to clear UX analytics (HTTP ${res.status})`);
  }
  return data;
}
