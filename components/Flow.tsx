"use client";

import { useRef, type CSSProperties } from "react";
import type { Step } from "@/content/portfolio";
import { gsap, useScene } from "@/lib/motion";
import styles from "./Flow.module.css";

/** Draws tread, drop, tread, drop... as the staircase scrolls past. */
function descend(root: HTMLElement) {
  const timeline = gsap.timeline({
    defaults: { ease: "none", duration: 1 },
    scrollTrigger: { trigger: root, start: "top 78%", end: "bottom 62%", scrub: true },
  });
  root.querySelectorAll("[data-tread], [data-drop]").forEach((line) => {
    timeline.from(line, line.hasAttribute("data-tread") ? { scaleX: 0 } : { scaleY: 0 });
  });
}

/** The workflow as a staircase across the grid, one line drawn down it. */
export function Flow({ steps }: { steps: Step[] }) {
  const ref = useRef<HTMLOListElement>(null);
  useScene(ref, descend);
  return (
    <ol ref={ref} className={styles.flow} style={{ "--n": steps.length } as CSSProperties}>
      {steps.map((step, i) => (
        <li key={step.name} style={{ "--i": i } as CSSProperties}>
          <i data-tread aria-hidden="true" />
          <h3>{step.name}</h3>
          <p className="prose">{step.note}</p>
          {i < steps.length - 1 && <i data-drop aria-hidden="true" />}
        </li>
      ))}
    </ol>
  );
}
