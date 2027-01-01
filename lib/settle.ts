/**
 * The first paint only needs the first screen. Sections marked [data-late] are
 * skipped by CSS (content-visibility, in app/globals.css) until `settle` opens
 * them one at a time, top to bottom, while the browser is idle. Anything that
 * would measure inside one waits for it with `whenReady`.
 */
const READY = "late:ready";

/** An inline module, so it never blocks the parser. These visits restore a scroll position, which needs real heights. */
export const settleEarly = `if(location.hash||performance.getEntriesByType("navigation")[0]?.type!=="navigate")document.documentElement.dataset.settled=""`;

const isSettled = () => "settled" in document.documentElement.dataset;

/** Calls `run` once the section around `element` is laid out. Returns a canceller. */
export function whenReady(element: Element, run: () => void) {
  const section = isSettled() ? null : element.closest("[data-late]:not([data-ready])");
  if (!section) {
    run();
    return () => {};
  }
  section.addEventListener(READY, run, { once: true });
  return () => section.removeEventListener(READY, run);
}

const whenIdle = (fn: () => void) =>
  "requestIdleCallback" in window ? requestIdleCallback(fn, { timeout: 300 }) : setTimeout(fn, 40);

/** For work in several steps: `await idle()` between them lets input through. */
export const idle = () => new Promise<void>((resolve) => void whenIdle(resolve));

/** Opens the late sections after load, then calls `done`. Returns a canceller. */
export function settle(done: () => void) {
  if (isSettled()) return () => {};
  let cancelled = false;

  /** Opens the next section, or finishes. Returns whether there may be more. */
  const open = () => {
    // Read fresh each time: the visitor may already be on another page.
    const section = document.querySelector<HTMLElement>("[data-late]:not([data-ready])");
    if (section) {
      section.dataset.ready = "";
      section.dispatchEvent(new Event(READY));
      return true;
    }
    cancel();
    document.documentElement.dataset.settled = "";
    done();
    return false;
  };
  const next = () => {
    if (!cancelled && open()) whenIdle(next);
  };
  // A link into the page cannot wait: its target needs its real position now.
  const jump = (event: MouseEvent) => {
    if (!(event.target as Element).closest('a[href*="#"]')) return;
    while (open());
  };
  const start = () => whenIdle(next);
  if (document.readyState === "complete") start();
  else window.addEventListener("load", start, { once: true });
  document.addEventListener("click", jump, true);
  function cancel() {
    cancelled = true;
    window.removeEventListener("load", start);
    document.removeEventListener("click", jump, true);
  }
  return cancel;
}
