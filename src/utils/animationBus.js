/**
 * Unified Priority Animation Bus & Safe UI Anchor Discovery for AlgoLingo.
 * Bridges Story Animations, the 26 Interactive Visual Labs (VizShell),
 * and Live C++17 Simulations (CppSimulationPlayer) so both the learner
 * and Byte can play, pause, step, reset, and inspect active frames.
 */

const controllers = new Map();

export function registerAnimationController(id, controller) {
  if (!id || !controller) return () => {};
  controllers.set(id, controller);
  return () => {
    const cur = controllers.get(id);
    if (cur === controller) controllers.delete(id);
  };
}

function getSortedControllers(kind = "auto") {
  const list = [];
  for (const [id, ctrl] of controllers.entries()) {
    if (!ctrl) continue;
    if (kind && kind !== "auto" && ctrl.kind !== kind) continue;
    let visible = true;
    try {
      if (typeof ctrl.isVisible === "function") visible = Boolean(ctrl.isVisible());
    } catch {
      visible = true;
    }
    if (!visible) continue;
    list.push({ id, ctrl, priority: Number(ctrl.priority) || 0 });
  }
  list.sort((a, b) => b.priority - a.priority);
  return list;
}

export function getActiveAnimationController(kind = "auto") {
  const sorted = getSortedControllers(kind);
  return sorted[0]?.ctrl || null;
}

export function getActiveAnimationState(kind = "auto") {
  const ctrl = getActiveAnimationController(kind);
  if (!ctrl || typeof ctrl.getState !== "function") return null;
  try {
    return ctrl.getState();
  } catch {
    return null;
  }
}

export function controlAnimation({ action, step, speed, kind = "auto" } = {}) {
  const ctrl = getActiveAnimationController(kind);
  if (!ctrl || typeof ctrl.control !== "function") {
    return { ok: false, error: "No animation is currently visible on screen." };
  }
  try {
    return ctrl.control({ action, step, speed });
  } catch {
    return { ok: false, error: "Could not control the active animation." };
  }
}

export function getVisibleMentorTargets(maxCount = 20) {
  if (typeof document === "undefined") return [];
  const seen = new Set();
  const out = [];
  const nodes = document.querySelectorAll("[data-mentor-target]");
  for (const el of nodes) {
    const id = el.getAttribute("data-mentor-target");
    if (!id || seen.has(id)) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) continue;
    // Prefer elements currently within or close to the viewport
    const inExtendedViewport =
      rect.bottom >= -120 && rect.top <= (window.innerHeight || 900) + 240;
    if (!inExtendedViewport) continue;
    seen.add(id);
    out.push(id);
    if (out.length >= maxCount) break;
  }
  return out;
}
