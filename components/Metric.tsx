"use client";

import { useRef, type CSSProperties } from "react";
import type { Metric as Data } from "@/content/portfolio";
import { ease, gsap, playOnce, useScene } from "@/lib/motion";
import styles from "./Metric.module.css";

function measure(root: HTMLElement) {
  const number = root.querySelector<HTMLElement>("[data-number]")!;
  const bar = root.querySelector<HTMLElement>("[data-bar]")!;
  const target = Number(number.dataset.number);
  const state = { n: 0 };
  return playOnce(
    root,
    () => { bar.style.transform = "scaleX(0)"; },
    () =>
      gsap
        .timeline({ defaults: { duration: 0.75, ease: ease.out } })
        .fromTo(bar, { scaleX: 0 }, { scaleX: 1 })
        .to(state, { n: target, onUpdate: () => { number.textContent = String(Math.round(state.n)); } }, 0),
    () => {
      bar.style.transform = "";
      number.textContent = String(target);
    },
  );
}

/** A result from the résumé. The line under it is the number, drawn to scale. `detailed` adds what it came from. */
export function Metric({ metric, large = false, detailed = false }: { metric: Data; large?: boolean; detailed?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useScene(ref, measure);
  const { value, kind, suffix = "", label, from } = metric;
  const unit = kind === "percent" ? "%" : suffix;
  const ticks = kind === "count" && value <= 60;

  return (
    <div ref={ref} className={`${styles.metric} ${large ? styles.large : ""}`}>
      <p>
        <span className="sr-only">{`${value}${unit} ${label}`}</span>
        <span className={styles.value} aria-hidden="true">
          <span data-number={value} style={{ minWidth: `${String(value).length}ch` }}>{value}</span>
          {unit}
        </span>
        <span className={styles.label} aria-hidden="true">{label}</span>
      </p>
      <div className={styles.track} aria-hidden="true">
        <i
          data-bar
          data-ticks={ticks || undefined}
          style={{ "--share": kind === "percent" ? `${value}%` : "100%", "--n": value } as CSSProperties}
        />
      </div>
      {detailed && from && <p className={`note ${styles.from}`}>{from}</p>}
    </div>
  );
}
