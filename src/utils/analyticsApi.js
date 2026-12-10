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

const MENTOR_QUESTIONS_PAGE_SIZE = 500;
const MENTOR_QUESTIONS_MAX_NOTES = 5000;

async function fetchMentorQuestionsPage({ offset, to, signal }) {
  const params = new URLSearchParams({ limit: String(MENTOR_QUESTIONS_PAGE_SIZE), offset: String(offset) });
  if (Number.isFinite(to)) params.set("to", String(to));
  const res = await fetch(apiUrl(`/api/admin/mentor-questions?${params}`), {
    method: "GET",
    credentials: "include",
    headers: adminHeaders(),
    cache: "no-store",
    signal,
  });
  if (res.status === 401) {
    clearAdminToken();
    throw new Error("Your admin session expired. Sign in again to view questions.");
  }
  if (res.status === 403) {
    throw new Error("Admin access is required to view learner questions.");
  }

  const data = res.ok ? await res.json().catch(() => null) : null;
  if (data?.ok !== true || !Array.isArray(data.notes)) {
    throw new Error("The questions service is unavailable. Try refreshing.");
  }
  return data;
}

export async function adminFetchMentorQuestions({ signal } = {}) {
  const firstPage = await fetchMentorQuestionsPage({ offset: 0, signal });
  const notes = new Map(firstPage.notes.map((note) => [note.id, note]));
  const to = firstPage.notes[0]?.createdAt;
  let pageSize = firstPage.notes.length;

  // Load every retained page so filters and grouped counts cover the same set of notes.
  for (let offset = MENTOR_QUESTIONS_PAGE_SIZE;
    pageSize === MENTOR_QUESTIONS_PAGE_SIZE && offset < MENTOR_QUESTIONS_MAX_NOTES;
    offset += MENTOR_QUESTIONS_PAGE_SIZE) {
    const page = await fetchMentorQuestionsPage({ offset, to, signal });
    pageSize = page.notes.length;
    for (const note of page.notes) notes.set(note.id, note);
  }

  return { notes: [...notes.values()], retentionDays: firstPage.retentionDays };
}
