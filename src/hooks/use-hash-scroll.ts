import { useEffect } from "react";

const USER_EVENTS = ["wheel", "touchstart", "pointerdown", "keydown"] as const;

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * Smooth anchor scrolling that lands exactly on the section.
 *
 * Sections above an anchor load lazily and push it down, so a native smooth
 * scroll stops short. Here the scroll is animated frame by frame and the
 * target's position is read again on every frame, so the animation follows the
 * section if the layout moves and ends exactly on it. The user can take over at
 * any moment.
 */
export function useHashScroll() {
  useEffect(() => {
    let cancel = () => {};
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const targetY = (id: string) => {
      const el = document.getElementById(id);
      if (!el) return null;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return Math.min(max, Math.max(0, el.getBoundingClientRect().top + window.scrollY));
    };

    const scrollTo = (y: number) => window.scrollTo({ top: y, behavior: "instant" });

    const animate = (id: string) => {
      cancel();
      const first = targetY(id);
      if (first === null) return;
      if (reducedMotion) return scrollTo(first);

      const startY = window.scrollY;
      const distance = Math.abs(first - startY);
      if (distance < 2) return;
      const duration = Math.min(1600, Math.max(700, 500 + distance * 0.12));
      const started = performance.now();
      let frame = 0;
      let end = first;

      const step = (now: number) => {
        // A lazy section briefly has no element while it swaps in: keep the
        // last known position until it is back.
        end = targetY(id) ?? end;
        const t = Math.min(1, (now - started) / duration);
        scrollTo(startY + (end - startY) * easeInOutCubic(t));
        if (t < 1) frame = requestAnimationFrame(step);
        else stop();
      };

      function stop() {
        cancelAnimationFrame(frame);
        USER_EVENTS.forEach((name) => window.removeEventListener(name, stop));
      }
      USER_EVENTS.forEach((name) => window.addEventListener(name, stop, { passive: true }));
      cancel = stop;
      frame = requestAnimationFrame(step);
    };

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest?.('a[href^="#"]');
      const id = link?.getAttribute("href")?.slice(1);
      if (!id || !document.getElementById(id)) return;
      event.preventDefault();
      if (window.location.hash !== `#${id}`) history.pushState(history.state, "", `#${id}`);
      animate(id);
    };

    // The hash typed in the address bar, or changed by back/forward.
    const onHashChange = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (id) animate(id);
    };

    const initial = decodeURIComponent(window.location.hash.slice(1));
    if (initial) {
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
      // Start at once: each frame overrides the browser's own hash scroll, so
      // there is a single smooth motion instead of two in a row.
      animate(initial);
    }
    document.addEventListener("click", onClick);
    window.addEventListener("hashchange", onHashChange);
    return () => {
      cancel();
      document.removeEventListener("click", onClick);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, []);
}
