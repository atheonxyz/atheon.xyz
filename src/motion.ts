/** Shared by the sections that hold the page still while scrolling moves a figure. */

/** Enough height, and motion is welcome. Keep in step with the stylesheets. */
export const pinned =
  "(min-height: 36rem) and (prefers-reduced-motion: no-preference)";

export const clamp = (v: number) => Math.max(0, Math.min(1, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** Where `v` sits between two points, eased, from 0 to 1. */
export function span(v: number, from: number, to: number) {
  const t = clamp((v - from) / (to - from));
  return t * t * (3 - 2 * t);
}

/** Scrolls a pinned section to one of its parts, once that part has settled. */
export function jumpTo(section: HTMLElement, index: number, parts: number) {
  if (!window.matchMedia(pinned).matches) return;
  const room = section.offsetHeight - window.innerHeight;
  const top = section.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({
    top: top + ((index + 0.9) / parts) * room,
    behavior: "smooth",
  });
}

/**
 * Calls `frame` on each refresh while the section is on screen, with how far
 * it has been scrolled (0 to `parts`), or null when the section is not pinned.
 */
export function followScroll(
  section: HTMLElement,
  parts: number,
  frame: (at: number | null, elapsed: number) => void,
) {
  const pin = window.matchMedia(pinned);
  let id = 0;
  let last = 0;
  function tick(now: number) {
    const elapsed = Math.min(0.1, (now - last) / 1000);
    last = now;
    const box = section.getBoundingClientRect();
    const seen = clamp(-box.top / Math.max(1, box.height - window.innerHeight));
    if (pin.matches) section.style.setProperty("--at", String(seen * parts));
    frame(pin.matches ? seen * parts : null, elapsed);
    id = requestAnimationFrame(tick);
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      cancelAnimationFrame(id);
      if (entry.isIntersecting) id = requestAnimationFrame(tick);
    },
    { rootMargin: "80px" },
  );
  observer.observe(section);
  return () => {
    cancelAnimationFrame(id);
    observer.disconnect();
  };
}
