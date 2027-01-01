"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useOnScreen, useReducedMotion } from "@/lib/motion";
import styles from "./Telemetry.module.css";

const POINTS = 120;
const WIDTH = 600;
const DEVICES = ["Device 1", "Device 2", "Device 3", "Device 4", "Device 5"];
const PIPELINE = ["Devices", "Storage", "REST API", "Dashboard"];
const OUTAGE = 3.4; // seconds a cut signal stays flat

/** Each device gets its own character. `t` is seconds, output is -1 to 1. */
function sample(device: number, t: number) {
  switch (device) {
    case 0: return 0.7 * Math.sin(t * 2.1) + 0.3 * Math.sin(t * 7.3);
    case 1: return Math.exp(-((((t * 0.9) % 1) - 0.3) ** 2) * 160) * 1.9 - 0.6 + 0.08 * Math.sin(t * 23);
    case 2: return Math.sign(Math.sin(t * 1.7)) * 0.7 + 0.1 * Math.sin(t * 19);
    case 3: return ((t * 0.55) % 1) * 1.6 - 0.8 + 0.06 * Math.sin(t * 31);
    default: return 0.55 * Math.sin(t * 9) * Math.sin(t * 0.8) + 0.3 * Math.sin(t * 3.1);
  }
}

const SPAN = 9; // seconds across the chart
const value = (device: number, t: number, cut: number) =>
  t > cut && t < cut + OUTAGE ? 0 : sample(device, t + 40);

function trace(device: number, now: number, cut = -99) {
  let d = "";
  for (let i = 0; i <= POINTS; i++) {
    const t = now - SPAN + (i / POINTS) * SPAN;
    d += `${i ? "L" : "M"}${(i / POINTS) * WIDTH} ${(50 - value(device, t, cut) * 40).toFixed(1)}`;
  }
  return d;
}

/** Five simulated sensors. Move across to read them, cut one to see it drop. */
export function Telemetry() {
  const ref = useRef<HTMLDivElement>(null);
  const plot = useRef<HTMLDivElement>(null);
  const paths = useRef<(SVGPathElement | null)[]>([]);
  const readings = useRef<(HTMLElement | null)[]>([]);
  const clock = useRef(0);
  const cuts = useRef<number[]>(DEVICES.map(() => -99));
  const probe = useRef<number | null>(null);
  const onScreen = useOnScreen(ref);
  const reduced = useReducedMotion();
  const [down, setDown] = useState<boolean[]>(DEVICES.map(() => false));

  const render = () => {
    const now = clock.current;
    const at = probe.current === null ? now : now - SPAN + probe.current * SPAN;
    DEVICES.forEach((_, i) => {
      paths.current[i]?.setAttribute("d", trace(i, now, cuts.current[i]));
      const el = readings.current[i];
      if (el) el.textContent = (50 + value(i, at, cuts.current[i]) * 40).toFixed(1);
    });
  };

  useEffect(() => {
    if (!onScreen || reduced) return;
    let frame = 0;
    let last = performance.now();
    let drawn = 0;
    const tick = (time: number) => {
      frame = requestAnimationFrame(tick);
      if (time - drawn < 32) return; // 30 fps is plenty for a chart recorder
      drawn = time;
      clock.current += Math.min(0.1, (time - last) / 1000);
      last = time;
      render();
      setDown((current) => {
        const next = cuts.current.map((cut) => clock.current > cut && clock.current < cut + OUTAGE);
        return next.some((v, i) => v !== current[i]) ? next : current;
      });
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [onScreen, reduced]);

  const cut = (device: number) => {
    if (reduced) {
      // Without motion there is no time axis to recover along, so toggle it.
      const off = cuts.current[device] > -99;
      cuts.current[device] = off ? -99 : clock.current - OUTAGE + 0.01;
      setDown((d) => d.map((v, i) => (i === device ? !off : v)));
      render();
      return;
    }
    cuts.current[device] = clock.current;
  };

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const box = plot.current!.getBoundingClientRect();
    probe.current = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
    ref.current!.style.setProperty("--probe", `${probe.current * 100}%`);
    ref.current!.dataset.probing = "";
    render();
  };
  const leave = () => {
    probe.current = null;
    delete ref.current!.dataset.probing;
    render();
  };

  const online = down.filter((d) => !d).length;

  return (
    <div ref={ref} className={styles.telemetry}>
      <p className={styles.summary}>
        <b>{online}</b> of {DEVICES.length} reporting
      </p>
      <div className={styles.channels} onPointerMove={move} onPointerLeave={leave}>
        {DEVICES.map((name, i) => (
          <div key={name} className={styles.channel} data-down={down[i] || undefined}>
            <button type="button" onClick={() => cut(i)} aria-label={`Cut the signal from ${name}`} data-cursor="Cut the signal">
              <span>{name}</span>
              <span className={styles.state}>{down[i] ? "No signal" : "Reporting"}</span>
            </button>
            <svg viewBox={`0 0 ${WIDTH} 100`} preserveAspectRatio="none" aria-hidden="true">
              <path ref={(el) => { paths.current[i] = el; }} d={trace(i, 0)} />
            </svg>
            <output ref={(el) => { readings.current[i] = el; }} aria-hidden="true">
              {(50 + value(i, 0, -99) * 40).toFixed(1)}
            </output>
          </div>
        ))}
        <div ref={plot} className={styles.plot} aria-hidden="true">
          <i />
        </div>
      </div>
      <ol className={styles.pipeline} data-live={(onScreen && !reduced) || undefined}>
        {PIPELINE.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </div>
  );
}
