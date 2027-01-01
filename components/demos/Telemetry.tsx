"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { useOnScreen, useReducedMotion } from "@/lib/motion";
import styles from "./Telemetry.module.css";

const POINTS = 200;
const WIDTH = 1000;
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
const AHEAD = 6; // seconds drawn beyond its right edge, for the line to move into
const LENGTH = SPAN + AHEAD;
const silent = (t: number, cut: number) => t >= cut && t < cut + OUTAGE;
const value = (device: number, t: number, cut: number) => (silent(t, cut) ? 0 : sample(device, t + 40));

/** The line of one device from the second `from` on, LENGTH seconds long. */
function trace(device: number, from: number, cut = -99) {
  let d = "";
  for (let i = 0; i <= POINTS; i++) {
    const part = i / POINTS;
    d += `${i ? "L" : "M"}${part * WIDTH} ${(50 - value(device, from + part * LENGTH, cut) * 40).toFixed(1)}`;
  }
  return d;
}

/** The page's animation clock in seconds, so numbers and moving lines agree. */
const pageTime = () => Number(document.timeline.currentTime) / 1000;

/**
 * Five simulated sensors. Move across to read them, cut one to see it drop.
 * A line is drawn once every few seconds, longer than the chart, and the browser
 * slides it along by itself. Only the numbers change in between.
 */
export function Telemetry() {
  const ref = useRef<HTMLDivElement>(null);
  const plot = useRef<HTMLDivElement>(null);
  const strips = useRef<(SVGSVGElement | null)[]>([]);
  const readings = useRef<(HTMLElement | null)[]>([]);
  /** Seconds at the right edge of the chart, and at the left end of the drawn lines. */
  const clock = useRef(0);
  const origin = useRef(-SPAN);
  /** When the clock stood at zero, in page time. Null while it stands still. */
  const zero = useRef<number | null>(null);
  const cuts = useRef<number[]>(DEVICES.map(() => -99));
  const probe = useRef<number | null>(null);
  const onScreen = useOnScreen(ref);
  const reduced = useReducedMotion();
  const [down, setDown] = useState<boolean[]>(DEVICES.map(() => false));

  const draw = (device: number) =>
    strips.current[device]?.firstElementChild!.setAttribute("d", trace(device, origin.current, cuts.current[device]));

  /** Moves the clock on, then shows the readings and who is down. */
  const update = () => {
    if (zero.current !== null) clock.current = pageTime() - zero.current;
    const now = clock.current;
    const at = probe.current === null ? now : now - SPAN + probe.current * SPAN;
    DEVICES.forEach((_, i) => {
      const el = readings.current[i];
      if (el) el.textContent = silent(at, cuts.current[i]) ? "–" : (50 + value(i, at, cuts.current[i]) * 40).toFixed(1);
    });
    setDown((current) => {
      const next = cuts.current.map((cut) => silent(now, cut));
      return next.some((v, i) => v !== current[i]) ? next : current;
    });
  };

  useEffect(() => {
    if (!onScreen || reduced) return;
    zero.current = pageTime() - clock.current;
    let moving: Animation[] = [];
    const redraw = (from: number) => {
      moving.forEach((animation) => animation.cancel());
      origin.current = from;
      DEVICES.forEach((_, i) => draw(i));
    };
    const slide = () => {
      // On the same points as the last time, so the shape does not change.
      const step = LENGTH / POINTS;
      const from = clock.current - SPAN;
      redraw(Math.floor(from / step) * step);
      moving = strips.current.map((strip) => {
        const animation = strip!.animate({ transform: ["none", `translateX(${(-100 * AHEAD) / LENGTH}%)`] }, AHEAD * 1000);
        animation.startTime = (pageTime() - (from - origin.current)) * 1000;
        return animation;
      });
    };
    slide();
    const timer = window.setInterval(() => {
      update();
      if (clock.current > origin.current + LENGTH - 1) slide();
    }, 200);
    return () => {
      window.clearInterval(timer);
      update();
      zero.current = null;
      redraw(clock.current - SPAN);
    };
  }, [onScreen, reduced]);

  const cut = (device: number) => {
    if (reduced) {
      // Without motion there is no time axis to recover along, so toggle it.
      cuts.current[device] = cuts.current[device] > -99 ? -99 : clock.current - OUTAGE + 0.01;
    } else {
      update();
      cuts.current[device] = clock.current;
    }
    draw(device);
    update();
  };

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const box = plot.current!.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    // On the names and the numbers beside the chart, show what is true now.
    if (x < 0 || x > 1) return leave();
    probe.current = x;
    ref.current!.style.setProperty("--probe", `${probe.current * 100}%`);
    ref.current!.dataset.probing = "";
    update();
  };
  const leave = () => {
    probe.current = null;
    delete ref.current!.dataset.probing;
    update();
  };

  const online = down.filter((d) => !d).length;

  return (
    <div ref={ref} className={styles.telemetry}>
      <p className={styles.summary}>
        <b>{online}</b> of {DEVICES.length} reporting
      </p>
      <div className={styles.channels} onPointerMove={move} onPointerLeave={leave} onPointerCancel={leave}>
        {DEVICES.map((name, i) => (
          <div key={name} className={styles.channel} data-down={down[i] || undefined}>
            <button type="button" onClick={() => cut(i)} aria-label={`Cut the signal from ${name}`} data-cursor="Cut the signal">
              <span>{name}</span>
              <span className={styles.state}>{down[i] ? "No signal" : "Reporting"}</span>
            </button>
            <div className={styles.chart} style={{ "--length": LENGTH / SPAN } as CSSProperties}>
              <svg ref={(el) => { strips.current[i] = el; }} viewBox={`0 0 ${WIDTH} 100`} preserveAspectRatio="none" aria-hidden="true">
                <path d={trace(i, -SPAN)} />
              </svg>
            </div>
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
