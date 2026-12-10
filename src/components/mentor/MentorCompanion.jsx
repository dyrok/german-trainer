import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowDown, ArrowLeftRight, ArrowUp, EyeOff, GripHorizontal, Maximize2, Minus, X } from "lucide-react";
import { MentorAvatarFigure, getMentorPersona } from "./MentorAvatarFigure.jsx";
import { MentorComposer } from "./MentorComposer.jsx";
import { MentorSettings, MentorThread, mentorAccess } from "./MentorThread.jsx";
import { getActiveAnimationState } from "../../utils/animationBus.js";

const DESKTOP = "(min-width: 1024px)";
const CONTROL = 46;
const GAP = 8;
const PROTECTED = "[data-mentor-protected], [data-testid='mentor-pointer-overlay'] > div";
const FOCUSABLE = "button:not([disabled]), [href], input:not([disabled]):not([type='hidden']), select:not([disabled]), textarea:not([disabled]), summary, [tabindex='0']";
const sameBox = (a, b) => a && b && a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
const clamp = (value, low, high) => Math.min(Math.max(value, low), high);

function closestFreeTop(x, width, desired, min, max, protectedRects) {
  if (max < min) return null;
  const obstacles = protectedRects.filter((rect) => rect.left < x + width + GAP && rect.right > x - GAP);
  const candidates = [desired, min, max, ...obstacles.flatMap((rect) => [rect.top - GAP - CONTROL, rect.bottom + GAP])];

  return candidates
    .filter((top) => top >= min && top <= max && obstacles.every((rect) => (
      top + CONTROL <= rect.top - GAP || top >= rect.bottom + GAP
    )))
    .sort((a, b) => Math.abs(a - desired) - Math.abs(b - desired))[0] ?? null;
}

function useCompanionLayout(active, open, dismissed, position, safeArea, reposition) {
  const [mobile, setMobile] = useState(() => !window.matchMedia(DESKTOP).matches);
  const [viewport, setViewport] = useState(null);
  const [placement, setPlacement] = useState(null);
  const [clearance, setClearance] = useState(0);

  useLayoutEffect(() => {
    if (!active) return;
    const media = window.matchMedia(DESKTOP);
    const visual = window.visualViewport;
    const observed = new Set();
    let frame = 0;

    function measure() {
      setMobile(!media.matches);
      if (media.matches) {
        // Desktop: keep the launcher and panel above any fixed bottom action bar (quiz feedback, Got it).
        let top = window.innerHeight;
        for (const element of observed) {
          if (getComputedStyle(element).position !== "fixed") continue;
          const rect = element.getBoundingClientRect();
          if (rect.height && rect.top > window.innerHeight / 2 && rect.bottom >= window.innerHeight - 2) top = Math.min(top, rect.top);
        }
        const next = top < window.innerHeight ? Math.round(window.innerHeight - top + GAP) : 0;
        setClearance((prev) => prev === next ? prev : next);
        return;
      }
      const box = {
        x: Math.round(visual?.offsetLeft || 0),
        y: Math.round(visual?.offsetTop || 0),
        width: Math.round(visual?.width || window.innerWidth),
        height: Math.round(visual?.height || window.innerHeight),
      };
      setViewport((prev) => sameBox(prev, box) ? prev : box);
      if (open) return;
      const inset = getComputedStyle(safeArea.current);
      const top = box.y + GAP + parseFloat(inset.paddingTop);
      const bottom = box.y + box.height - GAP - parseFloat(inset.paddingBottom) - CONTROL;
      const width = dismissed ? 74 : CONTROL;
      const left = box.x + GAP + parseFloat(inset.paddingLeft);
      const right = box.x + box.width - GAP - parseFloat(inset.paddingRight) - width;
      const rects = Array.from(observed, (element) => element.getBoundingClientRect());
      const preferred = position.current;
      const desired = preferred.y == null ? bottom : clamp(box.y + preferred.y, top, bottom);
      const targetX = preferred.side === "left" ? left : right;
      const otherX = preferred.side === "left" ? right : left;
      const x = preferred.x == null ? targetX : clamp(box.x + preferred.x, left, right);
      const nextY = closestFreeTop(x, width, desired, top, bottom, rects);
      const otherY = nextY === null ? closestFreeTop(otherX, width, desired, top, bottom, rects) : null;
      const slot = document.querySelector("[data-mentor-launcher-slot]");
      const next = {
        x: nextY === null ? otherX : x,
        y: nextY ?? otherY,
        slot: nextY === null && otherY === null ? slot : null,
        viewX: box.x,
        viewY: box.y,
        viewWidth: box.width,
      };
      if (next.y === null && !next.slot) next.y = top;
      setPlacement((prev) => prev && Object.keys(next).every((key) => prev[key] === next[key]) ? prev : next);
    }

    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    }

    const resize = new ResizeObserver(schedule);
    const layoutChanges = new MutationObserver((records) => {
      if (records.some(({ type }) => type === "childList")) observeProtected();
      schedule();
    });

    function observeProtected() {
      const elements = new Set(document.querySelectorAll(PROTECTED));
      if (elements.size === observed.size && Array.from(elements).every((element) => observed.has(element))) return;
      resize.disconnect();
      layoutChanges.disconnect();
      observed.clear();
      layoutChanges.observe(document.body, { childList: true, subtree: true });
      for (const element of elements) {
        observed.add(element);
        resize.observe(element);
        layoutChanges.observe(element, { attributes: true, attributeFilter: ["class", "style"] });
      }
    }

    layoutChanges.observe(document.body, { childList: true, subtree: true });
    observeProtected();
    if (!open) window.addEventListener("scroll", schedule, true);
    reposition.current = schedule;
    media.addEventListener("change", measure);
    window.addEventListener("resize", measure);
    visual?.addEventListener("resize", measure);
    visual?.addEventListener("scroll", measure);
    measure();
    return () => {
      reposition.current = null;
      cancelAnimationFrame(frame);
      resize.disconnect();
      layoutChanges.disconnect();
      media.removeEventListener("change", measure);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", schedule, true);
      visual?.removeEventListener("resize", measure);
      visual?.removeEventListener("scroll", measure);
    };
  }, [active, open, dismissed, position, safeArea, reposition]);

  return { mobile, viewport, placement, clearance };
}

function suggestionsFor(subject, subjectLabel, live) {
  if (live) return [
    { label: "Pause and explain", prompt: "Pause the animation and point out what is happening" },
    { label: "Step forward", prompt: "Step forward once and explain the next move" },
    { label: "Point me to it", prompt: "Point to where I should look first" },
    { label: "Toggle code", prompt: "Switch between showing and hiding code" },
  ];
  if (subject === "dsa") return [
    { label: "My next step", prompt: "Point me to my next best step" },
    { label: "Two Pointers", prompt: "Open Two Pointers & walk me through" },
    { label: "Hash Map clue", prompt: "Pull up the Hash Map Pattern clue" },
    { label: "Sandbox trace", prompt: "Open C++ Sandbox trace" },
  ];
  if (subject === "ai") return [
    { label: "My next step", prompt: "What should I study next?" },
    { label: "Prompt Safety lab", prompt: "Open the Prompt Safety visual lab" },
    { label: "Explain prompt injection", prompt: "Explain prompt injection simply" },
    { label: "Quiz me", prompt: "Give me a 5-question quiz" },
  ];
  return [
    { label: "My next step", prompt: `What should I practice next in ${subjectLabel}?` },
    { label: "Open course lab", prompt: "Open my course visual lab" },
    { label: "Quiz me", prompt: "Give me a quick 5-question quiz" },
  ];
}

export const MentorCompanion = React.memo(function MentorCompanion({
  engine, subject, subjectLabel, tab, actions, authUser, aiAccess,
  onOpenAuth, onOpenAdmin, onOpenWorkbench, renderMarkdown, hidden = false,
}) {
  const active = !hidden && tab !== "tutor";
  const open = active && engine.dockOpen;
  const [dismissed, setDismissed] = useState(false);
  const position = useRef({ side: "right" });
  const reposition = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const safeArea = useRef(null);
  const panel = useRef(null);
  const heading = useRef(null);
  const launcher = useRef(null);
  const opener = useRef(null);
  const launcherDrag = useRef(null);
  const skipLauncherClick = useRef(false);
  const sheetDrag = useRef(null);
  const { mobile, viewport, placement, clearance } = useCompanionLayout(active, open, dismissed, position, safeArea, reposition);
  const desktopClearance = !mobile && clearance ? { "--mentor-bottom": `${Math.max(clearance, 24)}px` } : undefined;
  const { setDockOpen } = engine;
  const persona = getMentorPersona(engine.persona);
  const access = mentorAccess(engine, authUser, aiAccess);

  useLayoutEffect(() => {
    if (!open) return;
    opener.current = document.activeElement;
    const desktopPointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const field = desktopPointer ? panel.current?.querySelector("textarea[aria-label='Message Mentor']:not([disabled])") : null;
    (field || heading.current)?.focus({ preventScroll: true });
    return () => {
      requestAnimationFrame(() => {
        const currentFocus = document.activeElement;
        if (panel.current || (currentFocus && currentFocus !== document.body)) return;
        const origin = opener.current;
        const target = origin?.isConnected && origin !== document.body && !origin.closest("[data-mentor-surface]")
          ? origin : launcher.current;
        target?.focus({ preventScroll: true });
      });
    };
  }, [open]);

  useEffect(() => {
    if (mobile && open && engine.spotlight) setDockOpen(false);
  }, [mobile, open, engine.spotlight, setDockOpen]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
        const menu = panel.current?.querySelector("details[open].mentor-settings");
        const composerMenu = panel.current?.querySelector("[data-composer-menu]");
        if (menu) {
          menu.open = false;
          menu.querySelector("summary").focus();
        } else if (composerMenu) {
          composerMenu.dispatchEvent(new CustomEvent("mentor:close-menu"));
        } else {
          setExpanded(false);
          setDockOpen(false);
        }
        return;
      }
      if (event.key !== "Tab" || !mobile) return;
      const focusable = [...(panel.current?.querySelectorAll(FOCUSABLE) || [])].filter((el) => el.getClientRects().length);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable.at(-1);
      const focus = document.activeElement;
      if (!focusable.includes(focus) || (event.shiftKey ? focus === first : focus === last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else {
        // Safari skips buttons when tabbing, so native focus can leave the dialog from its last field.
        setTimeout(() => {
          if (panel.current && !panel.current.contains(document.activeElement)) (event.shiftKey ? last : first).focus();
        });
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [open, mobile, setDockOpen]);

  function close({ hide = false } = {}) {
    if (hide) {
      setDismissed(true);
      opener.current = null;
    }
    setExpanded(false);
    setDockOpen(false);
  }

  function setPosition(next) {
    position.current = next;
    reposition.current?.();
  }

  function startLauncherDrag(event) {
    skipLauncherClick.current = false;
    if (!mobile || !placement || placement.slot || event.button !== 0) return;
    launcherDrag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, placement, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveLauncher(event) {
    const drag = launcherDrag.current;
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 7) return;
    drag.moved = true;
    setPosition({
      side: position.current.side,
      x: drag.placement.x - drag.placement.viewX + dx,
      y: drag.placement.y - drag.placement.viewY + dy,
    });
  }

  function endLauncherDrag(event) {
    const drag = launcherDrag.current;
    if (!drag || event.pointerId !== drag.id) return;
    launcherDrag.current = null;
    if (!drag.moved) return;
    skipLauncherClick.current = true;
    const x = drag.placement.x - drag.placement.viewX + (dismissed ? 37 : CONTROL / 2) + event.clientX - drag.x;
    setPosition({
      side: x < drag.placement.viewWidth / 2 ? "left" : "right",
      y: drag.placement.y - drag.placement.viewY + event.clientY - drag.y,
    });
  }

  if (!active) return null;

  const launcherButton = (
    <button
      ref={launcher}
      type="button"
      data-testid={dismissed ? "mentor-restore" : "mentor-avatar-dock"}
      data-mentor-surface
      aria-label={dismissed ? "Restore Mentor chat" : `Open ${persona.name} mentor companion`}
      aria-haspopup={mobile ? "dialog" : undefined}
      className={`mentor-launcher ${dismissed ? "mentor-launcher-restore" : ""} ${mobile && !placement?.slot ? "mentor-launcher-floating" : ""}`}
      onPointerDown={startLauncherDrag}
      onPointerMove={moveLauncher}
      onPointerUp={endLauncherDrag}
      onPointerCancel={endLauncherDrag}
      onLostPointerCapture={endLauncherDrag}
      onClick={(event) => {
        if (skipLauncherClick.current && event.detail) {
          skipLauncherClick.current = false;
          return;
        }
        opener.current = event.currentTarget;
        setDismissed(false);
        setDockOpen(true);
      }}
    >
      {dismissed ? "Mentor" : (
        <>
          <MentorAvatarFigure character={engine.persona} mood={engine.mood} size={32} speaking={engine.speaking} />
          <span className="mentor-launcher-caption"><strong>{persona.name}</strong><span>{engine.activeContext ? "Topic ready" : engine.statusLabel}</span></span>
        </>
      )}
    </button>
  );

  const short = mobile && viewport?.height < 560;
  const tall = expanded || short;
  return createPortal(
    <>
      <div ref={safeArea} className="mentor-safe-area" aria-hidden="true" />
      {!open && (mobile && placement?.slot
        ? createPortal(launcherButton, placement.slot)
        : (
          <div className="mentor-launcher-position" style={mobile && placement ? {
            top: placement.y, left: placement.x, bottom: "auto", right: "auto",
          } : desktopClearance}>{launcherButton}</div>
        ))}
      {open && (
        <>
          {mobile && <div aria-hidden="true" className="mentor-scrim" onClick={() => close()} />}
          <section
            ref={panel}
            role={mobile ? "dialog" : "region"}
            aria-modal={mobile || undefined}
            aria-labelledby="mentor-chat-heading"
            data-testid="mentor-companion-panel"
            data-mentor-surface
            data-short={short || undefined}
            data-expanded={tall || undefined}
            style={mobile && viewport ? {
              "--mentor-view-x": `${viewport.x}px`,
              "--mentor-view-y": `${viewport.y}px`,
              "--mentor-view-width": `${viewport.width}px`,
              "--mentor-view-height": `${viewport.height}px`,
              "--mentor-bottom-safe": viewport.height + viewport.y < window.innerHeight - 120 ? "0px" : undefined,
            } : desktopClearance}
            className="mentor-panel"
          >
            {mobile && (
              <button
                type="button"
                className="mentor-grip"
                data-testid="mentor-sheet-grip"
                aria-label={expanded ? "Collapse Mentor chat" : "Expand Mentor chat"}
                onPointerDown={(event) => {
                  if (event.button !== 0) return;
                  sheetDrag.current = { id: event.pointerId, y: event.clientY, moved: false };
                  event.currentTarget.setPointerCapture(event.pointerId);
                }}
                onPointerMove={(event) => {
                  const drag = sheetDrag.current;
                  if (!drag || drag.id !== event.pointerId || Math.abs(event.clientY - drag.y) < 24 || short) return;
                  drag.moved = true;
                  setExpanded(event.clientY < drag.y);
                }}
                onClick={(event) => {
                  const moved = sheetDrag.current?.moved;
                  sheetDrag.current = null;
                  if ((!moved || !event.detail) && !short) setExpanded((value) => !value);
                }}
                onPointerCancel={() => { sheetDrag.current = null; }}
              ><GripHorizontal size={24} /></button>
            )}
            <header className="mentor-header">
              <div className="mentor-header-identity">
                <div aria-hidden="true" className="mentor-header-avatar"><MentorAvatarFigure character={engine.persona} mood={engine.mood} size={34} speaking={engine.speaking} /></div>
                <div className="min-w-0">
                  <h2 ref={heading} tabIndex={-1} id="mentor-chat-heading">{persona.name} <span aria-hidden="true">· Mentor</span><span className="sr-only"> Mentor chat</span></h2>
                  <p className="mentor-header-status">{engine.statusLabel}</p>
                </div>
              </div>
              <div className="mentor-header-controls">
                <MentorSettings engine={engine} access={access}>
                  {mobile && <button type="button" onClick={() => {
                    const midpoint = placement ? placement.viewX + placement.viewWidth / 2 : window.innerWidth / 2;
                    const left = placement ? placement.x < midpoint : position.current.side === "left";
                    setPosition({ side: left ? "right" : "left", y: position.current.y });
                    close();
                  }}><ArrowLeftRight size={16} /> Move launcher to other side</button>}
                  <button type="button" onClick={() => close({ hide: true })}><EyeOff size={16} /> Hide launcher</button>
                  {onOpenWorkbench && <button type="button" onClick={onOpenWorkbench}><Maximize2 size={16} /> Open Mentor Studio</button>}
                </MentorSettings>
                {mobile && !short && (
                  <button type="button" className="mentor-control" title={expanded ? "Collapse sheet" : "Expand sheet"}
                    aria-label={expanded ? "Collapse sheet" : "Expand sheet"} onClick={() => setExpanded((value) => !value)}>
                    {expanded ? <ArrowDown size={17} /> : <ArrowUp size={17} />}
                  </button>
                )}
                <button type="button" className="mentor-control" aria-label="Minimize mentor" title="Minimize mentor" onClick={() => close()}><Minus size={17} /></button>
                <button type="button" className="mentor-control" data-mentor-close aria-label="Back to lesson" title="Back to lesson" onClick={() => close()}><X size={19} /></button>
              </div>
            </header>
            <MentorThread
              key={engine.composerKey}
              engine={engine}
              mentorName={persona.name}
              access={access}
              actions={actions}
              renderMarkdown={renderMarkdown}
              suggestions={suggestionsFor(subject, subjectLabel, Boolean(getActiveAnimationState()))}
              subject={subject}
              onOpenAuth={onOpenAuth}
              onOpenAdmin={onOpenAdmin}
            />
            <div className="mentor-composer-slot"><MentorComposer key={engine.composerKey} engine={engine} disabled={access.disabled} subject={subject} /></div>
          </section>
        </>
      )}
    </>,
    document.body,
  );
});
