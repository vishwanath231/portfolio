"use client";

import { OPENING_EVENT, OPENING_LIMIT } from "@/lib/opening";
import { playOpening } from "@/lib/opening-script";
import styles from "./Opening.module.css";

/**
 * The layer the opening draws on: four strokes, the progress line and the
 * percentage. Hidden unless the script below starts it. Comes straight before
 * the grid, whose lines it borrows, and before everything it holds back, which
 * CSS finds as its following siblings.
 */
export function Opening() {
  return (
    <div className={styles.opening} data-opening-layer aria-hidden="true" suppressHydrationWarning>
      <i className={styles.v} />
      <i className={styles.v} />
      <i className={styles.a} />
      <i className={styles.a} />
      <i className={styles.bar} />
      <div className={styles.count}>
        <b /><b /><b /><b />
      </div>
    </div>
  );
}

const onServer = typeof window === "undefined";

/**
 * Starts the opening without waiting for React. Goes last in <body>: the page is
 * parsed by then, so waiting for the stylesheets holds nothing up, and Next's own
 * data comes after it, so React cannot get there first. `face` is the name's font,
 * as in the CSS font shorthand.
 *
 * A client component only so that the script is sent once, in the HTML, and not
 * again in the page data or the bundle.
 */
export function OpeningScript({ face }: { face: string }) {
  const values = [OPENING_EVENT, OPENING_LIMIT, face].map((value) => JSON.stringify(value));
  return (
    <script
      type={onServer ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: onServer ? `(${playOpening})(${values})` : "" }}
    />
  );
}
