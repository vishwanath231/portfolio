"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useOnScreen, useReducedMotion } from "@/lib/motion";
import styles from "./System.module.css";

type Point = [x: number, y: number];
type Message = { to: number; tries: number; kind: "event" | "retry" | "dead"; again?: boolean };

const SERVICES = 7;
const POOL = 14;
const MAX_TRIES = 3;

/** Positions in percent, for a landscape and a portrait frame. */
const WIDE = {
  service: (i: number): Point => [10 + i * 13.33, 36],
  bus: (i: number): Point => [10 + i * 13.33, 62],
  /** Where messages meet the edge of the box. */
  port: (i: number): Point => [10 + i * 13.33, 45.5],
  entry: [50, 13] as Point,
  dead: [90, 84] as Point,
  deadJoin: [95, 62] as Point,
};
const TALL = {
  service: (i: number): Point => [26, 21 + i * 9.4],
  bus: (i: number): Point => [68, 21 + i * 9.4],
  port: (i: number): Point => [43, 21 + i * 9.4],
  entry: [26, 10] as Point,
  dead: [68, 91] as Point,
  deadJoin: [68, 84] as Point,
};
type Layout = typeof WIDE;

const line = (...points: Point[]) => "M" + points.map((p) => p.join(" ")).join("L");

function wires(layout: Layout, tall: boolean) {
  const out: string[] = [];
  for (let i = 0; i < SERVICES; i++) {
    const s = layout.service(i);
    out.push(line(s, layout.bus(i)));
    out.push(tall ? line([s[0] - 18, layout.entry[1]], [s[0] - 18, s[1]], s) : line([s[0], 22], s));
  }
  out.push(tall ? line(layout.entry, [layout.entry[0] - 18, layout.entry[1]]) : line(layout.entry, [50, 22]));
  if (!tall) out.push(line([layout.service(0)[0], 22], [layout.service(6)[0], 22]));
  return out.join("");
}

/**
 * Seven services around an event bus. Take one offline: messages to it are
 * retried, then set aside, and delivered once it is back.
 */
export function System() {
  const ref = useRef<HTMLDivElement>(null);
  const dots = useRef<(HTMLElement | null)[]>([]);
  const offline = useRef<boolean[]>(Array(SERVICES).fill(false));
  const waiting = useRef<number[]>([]);
  const tally = useRef({ delivered: 0, retried: 0 });
  const onScreen = useOnScreen(ref);
  const reduced = useReducedMotion();
  const [off, setOff] = useState<boolean[]>(() => Array(SERVICES).fill(false));
  const [counts, setCounts] = useState({ delivered: 0, retried: 0, dead: 0 });

  useEffect(() => {
    const root = ref.current;
    if (!root || !onScreen || reduced) return;
    const flights = new Map<HTMLElement, { message: Message; animation: Animation }>();
    let box = { w: root.clientWidth, h: root.clientHeight };
    const layout = () => (box.w < 700 ? TALL : WIDE);
    const count = () => setCounts({ ...tally.current, dead: waiting.current.length });

    /** One leg of the journey. The browser moves the dot by itself, off the main thread. */
    const fly = (dot: HTMLElement, message: Message, path: Point[], seconds: number) => {
      const steps = path.map(([x, y], i) => (i ? Math.hypot(x - path[i - 1][0], y - path[i - 1][1]) : 0));
      const total = steps.reduce((a, b) => a + b, 0);
      let done = 0;
      const frames = path.map(([x, y], i) => ({
        transform: `translate(${((x / 100) * box.w).toFixed(1)}px, ${((y / 100) * box.h).toFixed(1)}px)`,
        opacity: 1,
        offset: i === path.length - 1 ? 1 : (done += steps[i]) / total,
      }));
      dot.dataset.kind = message.kind;
      const animation = dot.animate(frames, seconds * 1000);
      animation.onfinish = () => arrive(dot, message);
      flights.set(dot, { message, animation });
    };

    /** Sends one to `again` from the dead-letter box, or a new one. Returns whether it left. */
    const publish = (again?: number) => {
      const from = Math.floor(Math.random() * SERVICES);
      const to = again ?? (from + 1 + Math.floor(Math.random() * (SERVICES - 1))) % SERVICES;
      const dot = dots.current.find((d) => d && !flights.has(d));
      if (!dot || (again === undefined && offline.current[from])) return false;
      const l = layout();
      const start = again === undefined ? [l.port(from), l.bus(from)] : [l.dead, l.deadJoin];
      fly(dot, { to, tries: 0, kind: "event", again: again !== undefined }, [...start, l.bus(to), l.port(to)], 1.6);
      return true;
    };

    const arrive = (dot: HTMLElement, m: Message) => {
      const l = layout();
      flights.delete(dot);
      if (m.kind === "dead") waiting.current.push(m.to);
      else if (!offline.current[m.to]) {
        tally.current.delivered++;
        root.querySelector(`[data-service="${m.to}"]`)?.animate({ opacity: [0.65, 0] }, { duration: 500, easing: "ease-out", pseudoElement: "::before" });
      } else if (m.tries < MAX_TRIES) {
        tally.current.retried++;
        fly(dot, { ...m, tries: m.tries + 1, kind: "retry" }, [l.port(m.to), l.bus(m.to), l.port(m.to)], 1.05);
      } else fly(dot, { ...m, kind: "dead" }, [l.port(m.to), l.bus(m.to), l.deadJoin, l.dead], 1.65);
      count();
    };

    /** Clears the air. A message that had failed before is kept, as the demo promises. */
    const land = () => {
      flights.forEach(({ message, animation }) => {
        animation.cancel();
        if (message.tries || message.again) waiting.current.push(message.to);
      });
      flights.clear();
    };

    const sizes = new ResizeObserver(() => {
      if (box.w === root.clientWidth && box.h === root.clientHeight) return;
      box = { w: root.clientWidth, h: root.clientHeight };
      land();
    });
    sizes.observe(root);
    const timer = window.setInterval(() => {
      const ready = waiting.current.findIndex((to) => !offline.current[to]);
      if (ready < 0) publish();
      else if (publish(waiting.current[ready])) {
        waiting.current.splice(ready, 1);
        count();
      }
    }, 420);
    return () => {
      window.clearInterval(timer);
      sizes.disconnect();
      land();
    };
  }, [onScreen, reduced]);

  const toggle = (i: number) => {
    offline.current[i] = !offline.current[i];
    setOff(offline.current.slice());
  };

  return (
    <div ref={ref} className={styles.system}>
      <svg className={styles.wires} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <g className={styles.wide}>
          <path d={wires(WIDE, false)} />
          <path className={styles.bus} d={line([5, 62], WIDE.deadJoin)} />
          <path d={line(WIDE.deadJoin, [95, 84], WIDE.dead)} className={styles.spare} />
        </g>
        <g className={styles.tall}>
          <path d={wires(TALL, true)} />
          <path className={styles.bus} d={line([68, 15], TALL.deadJoin)} />
          <path d={line(TALL.deadJoin, TALL.dead)} className={styles.spare} />
        </g>
      </svg>

      <p className={`${styles.node} ${styles.entry}`}>Load balancer</p>
      {off.map((isOff, i) => {
        const [wx, wy] = WIDE.service(i);
        const [tx, ty] = TALL.service(i);
        return (
          <button
            key={i}
            type="button"
            data-service={i}
            aria-pressed={isOff}
            aria-label={`Service ${i + 1}, ${isOff ? "offline. Bring it back" : "running. Take it offline"}`}
            data-cursor={isOff ? "Bring it back" : "Take it offline"}
            className={`${styles.node} ${styles.service}`}
            style={{ "--wx": wx, "--wy": wy, "--tx": tx, "--ty": ty } as CSSProperties}
            onClick={() => toggle(i)}
          >
            <b>{i + 1}</b>
            <span>{isOff ? "Offline" : "Running"}</span>
          </button>
        );
      })}
      <p className={styles.busName}>Pub/Sub events</p>
      <p className={`${styles.node} ${styles.dead}`} data-full={counts.dead > 0 || undefined}>
        <span>Dead-letter</span> <b>{counts.dead}</b>
      </p>

      {Array.from({ length: POOL }, (_, i) => (
        <i key={i} ref={(el) => { dots.current[i] = el; }} className={styles.dot} aria-hidden="true" />
      ))}

      <dl className={styles.counts}>
        <div><dt>Delivered</dt><dd>{counts.delivered}</dd></div>
        <div><dt>Retried</dt><dd>{counts.retried}</dd></div>
      </dl>
      <p className={styles.ground}>Cloud Run, Docker, PostgreSQL, Secret Manager. Provisioned with Terraform.</p>
    </div>
  );
}
