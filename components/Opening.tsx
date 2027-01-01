"use client";

import type { ReactNode } from "react";
import { OPENING_EVENT, OPENING_LIMIT } from "@/lib/opening";
import { playOpening } from "@/lib/opening-script";
import styles from "./Opening.module.css";

const onServer = typeof window === "undefined";

/**
 * The layer the opening draws on: four strokes, the progress line and the
 * percentage. Hidden unless the script starts it. Wraps the grid, whose lines it
 * borrows, and comes before everything it holds back, which CSS finds as its
 * following siblings. `face` is the name's font, as in the CSS font shorthand.
 *
 * The script is inline because it does not wait for React, and a module so that
 * it never blocks the parser; it still runs by the first paint. It is a client component only so that the script is sent once, in
 * the HTML, and not again in the page data or the bundle.
 */
export function Opening({ face, children }: { face: string; children: ReactNode }) {
  return (
    <>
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
      {children}
      <script
        type={onServer ? "module" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: onServer ? `(${playOpening})(${[OPENING_EVENT, OPENING_LIMIT, face].map((value) => JSON.stringify(value))})` : "" }}
      />
    </>
  );
}
