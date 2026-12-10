import React, { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, RefreshCw } from "lucide-react";
import { adminFetchMentorQuestions } from "../../utils/analyticsApi.js";
import { ALLOWED_SUBJECTS } from "../../utils/mentorGuard.js";

const PAGE_SIZE = 24;
const SECONDS_PER_DAY = 86400;
const GROUP_PREVIEW_SIZE = 5;
const NOTE_DATE = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });
const EMPTY_NOTES = [];

function formatSlug(slug, fallback) {
  if (!slug) return fallback;
  const label = slug.replace(/[-_]+/g, " ");
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function courseLabel(subject) {
  return formatSlug(subject, "Unknown course");
}

function lessonLabel(lessonId) {
  return formatSlug(lessonId, "No lesson recorded");
}

function lessonKey(note) {
  return JSON.stringify([note.subject ?? "", note.lessonId ?? ""]);
}

function countGroups(notes, getGroup) {
  const groups = new Map();
  for (const note of notes) {
    const { key, label } = getGroup(note);
    const group = groups.get(key);
    if (group) group.count += 1;
    else groups.set(key, { key, label, count: 1 });
  }
  return [...groups.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

function FilterSelect({ label, value, onChange, children }) {
  return (
    <label className="min-w-0 space-y-1.5 text-sm font-medium text-[var(--text-main)]">
      <span className="block">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="block min-h-11 w-full min-w-0 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-base font-normal sm:text-sm"
      >
        {children}
      </select>
    </label>
  );
}

function GroupCounts({ title, groups }) {
  return (
    <section className="studio-card min-w-0 p-4">
      <h3 className="mb-2 text-sm font-medium text-[var(--text-main)]">{title}</h3>
      <dl className="divide-y divide-[var(--border-soft)] text-sm">
        {groups.slice(0, GROUP_PREVIEW_SIZE).map(({ key, label, count }) => (
          <div key={key} className="flex items-start justify-between gap-3 py-1.5">
            <dt className="[overflow-wrap:anywhere] text-[var(--text-secondary)]">{label}</dt>
            <dd className="font-mono tabular-nums text-[var(--text-main)]">{count.toLocaleString()}</dd>
          </div>
        ))}
      </dl>
      {groups.length > GROUP_PREVIEW_SIZE && (
        <p className="mt-2 text-xs text-[var(--text-muted)]">Showing the top {GROUP_PREVIEW_SIZE} of {groups.length}.</p>
      )}
    </section>
  );
}

function QuestionCard({ note }) {
  const [expanded, setExpanded] = useState(false);
  const excerpt = Array.from(note.excerpt);
  const canExpand = excerpt.length > 240;
  const date = Number.isFinite(note.createdAt) ? new Date(note.createdAt * 1000) : null;
  const hasDate = date && Number.isFinite(date.getTime());

  return (
    <article className="studio-card min-w-0 space-y-3 p-4">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 text-xs text-[var(--text-secondary)]">
        <p className="min-w-0 [overflow-wrap:anywhere]">
          <span className="font-medium text-[var(--text-main)]">{courseLabel(note.subject)}</span>
          {note.lessonId && <> · {lessonLabel(note.lessonId)}</>}
          {note.screen && <> · {formatSlug(note.screen)}</>}
        </p>
        {hasDate && <time dateTime={date.toISOString()}>{NOTE_DATE.format(date)}</time>}
      </div>
      <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-main)] [overflow-wrap:anywhere]">
        {canExpand && !expanded ? `${excerpt.slice(0, 240).join("").trimEnd()}…` : note.excerpt}
      </p>
      {(canExpand || ALLOWED_SUBJECTS.includes(note.subject)) && (
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-[var(--accent-primary-ink)]">
          {canExpand && (
            <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)} className="min-h-11 underline underline-offset-2">
              {expanded ? "Show less" : "Read full excerpt"}
            </button>
          )}
          {ALLOWED_SUBJECTS.includes(note.subject) && (
            <a
              href={`?${new URLSearchParams({ subject: note.subject })}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${courseLabel(note.subject)} course in a new tab`}
              className="inline-flex min-h-11 items-center gap-1 underline underline-offset-2"
            >
              Open course <ArrowUpRight aria-hidden="true" size={13} />
            </a>
          )}
        </div>
      )}
    </article>
  );
}

export function AdminQuestionsPanel() {
  const [result, setResult] = useState({ status: "loading" });
  const [refreshCount, setRefreshCount] = useState(0);
  const [course, setCourse] = useState("");
  const [lesson, setLesson] = useState("");
  const [days, setDays] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    const controller = new AbortController();
    adminFetchMentorQuestions({ signal: controller.signal })
      .then(({ notes, retentionDays }) => {
        if (controller.signal.aborted) return;
        setResult({
          status: "ready",
          retentionDays,
          loadedAt: Math.floor(Date.now() / 1000),
          notes: notes.filter((note) => typeof note?.excerpt === "string" && note.excerpt.trim())
            .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)),
        });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setResult({
          status: "error",
          message: error instanceof TypeError ? "Could not connect to the questions service. Try refreshing." : error.message,
        });
      });
    return () => controller.abort();
  }, [refreshCount]);

  const notes = result.notes ?? EMPTY_NOTES;
  const { courses, lessons, matches, courseGroups, lessonGroups } = useMemo(() => {
    const courses = countGroups(notes.filter((note) => note.subject), (note) => ({
      key: note.subject, label: courseLabel(note.subject),
    }));
    const courseNotes = notes.filter((note) => !course || note.subject === course);
    const lessons = countGroups(courseNotes.filter((note) => note.lessonId), (note) => ({
      key: lessonKey(note),
      label: course ? lessonLabel(note.lessonId) : `${lessonLabel(note.lessonId)} · ${courseLabel(note.subject)}`,
    }));
    const cutoff = days ? result.loadedAt - Number(days) * SECONDS_PER_DAY : null;
    const matches = courseNotes.filter((note) => (
      (!lesson || lessonKey(note) === lesson) && (cutoff === null || note.createdAt >= cutoff)
    ));
    const courseGroups = countGroups(matches, (note) => ({
      key: note.subject || "", label: courseLabel(note.subject),
    }));
    const lessonGroups = countGroups(matches, (note) => ({
      key: lessonKey(note), label: `${lessonLabel(note.lessonId)} · ${courseLabel(note.subject)}`,
    }));
    return { courses, lessons, matches, courseGroups, lessonGroups };
  }, [notes, course, lesson, days, result.loadedAt]);

  function refresh() {
    setResult({ status: "loading" });
    setVisibleCount(PAGE_SIZE);
    setRefreshCount((count) => count + 1);
  }

  function changeFilter(setFilter, value) {
    setFilter(value);
    setVisibleCount(PAGE_SIZE);
  }

  function resetFilters() {
    changeFilter(setCourse, "");
    setLesson("");
    setDays("");
  }

  const loading = result.status === "loading";
  const ready = result.status === "ready";

  return (
    <section className="min-w-0 space-y-4" aria-labelledby="mentor-questions-heading">
      <header className="studio-card flex flex-wrap items-start justify-between gap-3 p-4 sm:p-5">
        <div className="min-w-0">
          <h2 id="mentor-questions-heading" className="font-studio text-xl font-medium text-[var(--text-main)]">Learner questions</h2>
          <p className="mt-1 max-w-prose text-sm leading-relaxed text-[var(--text-secondary)]">
            Learners opted in to share these redacted excerpts. Use recurring questions to choose which lessons, examples, or quiz explanations to improve.
          </p>
          {Number.isFinite(result.retentionDays) && (
            <p className="mt-2 text-xs text-[var(--text-muted)]">Notes are kept for up to {result.retentionDays} days.</p>
          )}
        </div>
        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="duo-btn inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm font-medium text-[var(--text-main)] disabled:opacity-60"
        >
          <RefreshCw size={15} aria-hidden="true" className={loading ? "motion-safe:animate-spin" : ""} /> Refresh
        </button>
      </header>

      {loading && <p role="status" className="studio-card p-4 text-sm text-[var(--text-secondary)]">Loading questions…</p>}
      {result.status === "error" && (
        <p role="alert" className="rounded-xl border border-[var(--sem-negative-border)] bg-[var(--sem-negative-soft)] p-4 text-sm text-[var(--sem-negative)]">{result.message}</p>
      )}
      {ready && notes.length === 0 && (
        <div className="studio-card p-4 text-sm text-[var(--text-secondary)]">
          <p className="font-medium text-[var(--text-main)]">No shared questions yet</p>
          <p className="mt-1">Questions will appear here when learners choose to share them.</p>
        </div>
      )}

      {ready && notes.length > 0 && (
        <>
          <div className="studio-card grid gap-3 p-4 sm:grid-cols-3">
            <FilterSelect label="Course" value={course} onChange={(value) => {
              changeFilter(setCourse, value);
              setLesson("");
            }}>
              <option value="">All courses</option>
              {course && !courses.some((item) => item.key === course) && <option value={course}>{courseLabel(course)}</option>}
              {courses.map(({ key, label }) => <option key={key} value={key}>{label}</option>)}
            </FilterSelect>
            <FilterSelect label="Lesson" value={lesson} onChange={(value) => changeFilter(setLesson, value)}>
              <option value="">All lessons</option>
              {lesson && !lessons.some((item) => item.key === lesson) && <option value={lesson}>Previously selected lesson</option>}
              {lessons.map(({ key, label }) => <option key={key} value={key}>{label}</option>)}
            </FilterSelect>
            <FilterSelect label="Date range" value={days} onChange={(value) => changeFilter(setDays, value)}>
              <option value="">All available dates</option>
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
            </FilterSelect>
          </div>

          {matches.length === 0 ? (
            <div className="studio-card p-4 text-sm">
              <p role="status" className="text-[var(--text-secondary)]">No questions match these filters.</p>
              <button type="button" onClick={resetFilters} className="min-h-11 font-medium text-[var(--accent-primary-ink)] underline underline-offset-2">Reset filters</button>
            </div>
          ) : (
            <>
              <div className="grid gap-3 md:grid-cols-2">
                <GroupCounts title="Questions by course" groups={courseGroups} />
                <GroupCounts title="Questions by lesson" groups={lessonGroups} />
              </div>
              <section aria-labelledby="recent-mentor-questions-heading" className="space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 id="recent-mentor-questions-heading" className="font-studio text-lg font-medium text-[var(--text-main)]">Recent excerpts</h3>
                  <p role="status" className="text-xs text-[var(--text-muted)]">
                    Showing {Math.min(visibleCount, matches.length).toLocaleString()} of {matches.length.toLocaleString()}
                  </p>
                </div>
                <div className="grid gap-3 xl:grid-cols-2">
                  {matches.slice(0, visibleCount).map((note) => <QuestionCard key={note.id} note={note} />)}
                </div>
                {visibleCount < matches.length && (
                  <button
                    type="button"
                    onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                    className="duo-btn min-h-11 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm font-medium text-[var(--text-main)]"
                  >
                    Show more excerpts
                  </button>
                )}
              </section>
            </>
          )}
        </>
      )}
    </section>
  );
}
