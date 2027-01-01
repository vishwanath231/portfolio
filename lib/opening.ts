/**
 * The opening: the first homepage visit of a session, while the first screen's
 * type may still be loading. lib/opening-script.ts runs it and writes the stage to
 * data-opening on the layer in components/Opening.tsx. CSS and the code below
 * read it. (Not on <html>: React clears that once in development.)
 *
 *   hold    lines draw in, the hero's entrance waits
 *   weave   four grid lines are away forming the initials
 *   launch  the initials fly to the hero, which starts its entrance
 *   land    the real letters take over from the strokes
 *   (none)  over, or never ran
 */
export const OPENING_EVENT = "opening";

/** Longest wait for the type once the page is on screen, in ms. After that the hero enters in its fallback font. */
export const OPENING_LIMIT = 1500;

/** True while the initials are not yet part of the hero. */
export const isOpening = () => {
  const stage = document.querySelector<HTMLElement>("[data-opening-layer]")?.dataset.opening;
  return stage !== undefined && stage !== "land";
};

/** Calls `run` once the initials have landed, or now if nothing is playing. Returns a canceller. */
export function whenOpened(run: () => void) {
  if (!isOpening()) {
    run();
    return () => {};
  }
  const check = () => {
    if (isOpening()) return;
    window.removeEventListener(OPENING_EVENT, check);
    run();
  };
  window.addEventListener(OPENING_EVENT, check);
  return () => window.removeEventListener(OPENING_EVENT, check);
}
