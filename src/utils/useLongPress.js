import { useCallback, useEffect, useRef } from "react";

const HOLD_MS = 420;
const MOVE_TOLERANCE_PX = 10;

/**
 * Long-press (touch / pen) and right-click (mouse, keyboard context-menu key) in one binder.
 *
 * One hook instance can serve a whole list: call `bind(payload)` per element and spread the
 * result onto it. `onLongPress(payload, point)` receives where the press happened:
 *   point = { x, y, rect, pointer: "touch" | "mouse" }
 *
 * - Moving more than 10px cancels the hold, so scrolling and swiping keep working.
 * - The click that follows a successful hold is swallowed, so the element's tap action doesn't also fire.
 * - While the finger is down the element gets `data-pressing="true"` (styled in styles.css).
 */
export function useLongPress(onLongPress, { delay = HOLD_MS } = {}) {
  const callbackRef = useRef(onLongPress);
  callbackRef.current = onLongPress;
  const press = useRef({ timer: 0, x: 0, y: 0, el: null, fired: false });

  const cancel = useCallback(() => {
    const p = press.current;
    if (p.timer) {
      clearTimeout(p.timer);
      p.timer = 0;
    }
    if (p.el) {
      p.el.removeAttribute("data-pressing");
      p.el = null;
    }
  }, []);

  useEffect(() => cancel, [cancel]);

  return useCallback(
    (payload) => ({
      onPointerDown(e) {
        press.current.fired = false;
        // Mouse users get the menu from right-click instead of a hold.
        if (e.pointerType === "mouse" || !e.isPrimary) return;
        cancel();
        const p = press.current;
        p.x = e.clientX;
        p.y = e.clientY;
        p.el = e.currentTarget;
        p.el.setAttribute("data-pressing", "true");
        p.timer = setTimeout(() => {
          const el = p.el;
          p.timer = 0;
          p.fired = true;
          if (el) el.removeAttribute("data-pressing");
          p.el = null;
          try {
            navigator.vibrate?.(10);
          } catch {}
          callbackRef.current?.(payload, { x: p.x, y: p.y, rect: el?.getBoundingClientRect(), pointer: "touch" });
        }, delay);
      },
      onPointerMove(e) {
        const p = press.current;
        if (p.timer && Math.hypot(e.clientX - p.x, e.clientY - p.y) > MOVE_TOLERANCE_PX) cancel();
      },
      onPointerUp: cancel,
      onPointerCancel: cancel,
      onContextMenu(e) {
        e.preventDefault();
        if (press.current.fired) return; // a touch hold already opened the menu
        cancel();
        const rect = e.currentTarget.getBoundingClientRect();
        const fromKeyboard = e.clientX === 0 && e.clientY === 0;
        callbackRef.current?.(
          payload,
          fromKeyboard
            ? { x: rect.left + rect.width / 2, y: rect.bottom, rect, pointer: "touch" }
            : { x: e.clientX, y: e.clientY, rect, pointer: "mouse" }
        );
      },
      onClickCapture(e) {
        if (!press.current.fired) return;
        press.current.fired = false;
        e.preventDefault();
        e.stopPropagation();
      },
    }),
    [cancel, delay]
  );
}
