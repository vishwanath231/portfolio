"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useOnScreen, useReducedMotion } from "@/lib/motion";
import styles from "./System.module.css";

type Point = [x: number, y: number];
type Message = { to: number; path: Point[]; progress: number; speed: number; tries: number; kind: "event" | "retry" | "dead" };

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

function at(path: Point[], progress: number): Point {
  const lengths = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]));
  let distance = progress * lengths.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lengths.length; i++) {
    if (distance <= lengths[i] || i === lengths.length - 1) {
      const t = lengths[i] ? Math.min(1, distance / lengths[i]) : 1;
      return [path[i][0] + (path[i + 1][0] - path[i][0]) * t, path[i][1] + (path[i + 1][1] - path[i][1]) * t];
    }
    distance -= lengths[i];
  }
  return path[path.length - 1];
}

/**
 * Seven services around an event bus. Take one offline: messages to it are
 * retried, then set aside, and delivered once it is back.
 */
export function System() {
  const ref = useRef<HTMLDivElement>(null);
  const dots = useRef<(HTMLElement | null)[]>([]);
  const messages = useRef<Message[]>([]);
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
    let frame = 0;
    let last = performance.now();
    let nextEvent = 0;
    let box = { w: root.clientWidth, h: root.clientHeight };
    const layout = () => (box.w < 700 ? TALL : WIDE);
    const sizes = new ResizeObserver(() => {
      box = { w: root.clientWidth, h: root.clientHeight };
      messages.current = [];
    });
    sizes.observe(root);

    const publish = (to?: number) => {
      const from = Math.floor(Math.random() * SERVICES);
      const target = to ?? (from + 1 + Math.floor(Math.random() * (SERVICES - 1))) % SERVICES;
      if (messages.current.length >= POOL || (to === undefined && offline.current[from])) return;
      const l = layout();
      const start = to === undefined ? [l.port(from), l.bus(from)] : [l.dead, l.deadJoin];
      messages.current.push({ to: target, path: [...start, l.bus(target), l.port(target)], progress: 0, speed: 0.62, tries: 0, kind: "event" });
    };

    const arrive = (m: Message): boolean => {
      const l = layout();
      if (m.kind === "dead") {
        waiting.current.push(m.to);
        return false;
      }
      if (!offline.current[m.to]) {
        tally.current.delivered++;
        root.querySelector<HTMLElement>(`[data-service="${m.to}"]`)?.animate(
          [{ backgroundColor: "#d1ff57", color: "#101113" }, {}],
          { duration: 500, easing: "ease-out" },
        );
        return false;
      }
      if (m.tries < MAX_TRIES) {
        m.tries++;
        tally.current.retried++;
        m.kind = "retry";
        m.path = [l.port(m.to), l.bus(m.to), l.port(m.to)];
        m.progress = 0;
        m.speed = 0.95;
        return true;
      }
      m.kind = "dead";
      m.path = [l.port(m.to), l.bus(m.to), l.deadJoin, l.dead];
      m.progress = 0;
      m.speed = 0.6;
      return true;
    };

    const tick = (time: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (time - last) / 1000);
      last = time;
      if (time > nextEvent) {
        nextEvent = time + 420;
        const ready = waiting.current.findIndex((to) => !offline.current[to]);
        if (ready >= 0 && messages.current.length < POOL) publish(waiting.current.splice(ready, 1)[0]);
        else publish();
      }
      messages.current = messages.current.filter((m) => {
        m.progress += dt * m.speed;
        return m.progress < 1 || arrive(m);
      });
      dots.current.forEach((dot, i) => {
        if (!dot) return;
        const m = messages.current[i];
        dot.style.opacity = m ? "1" : "0";
        if (!m) return;
        const [x, y] = at(m.path, m.progress);
        dot.style.transform = `translate(${((x / 100) * box.w).toFixed(1)}px, ${((y / 100) * box.h).toFixed(1)}px)`;
        dot.dataset.kind = m.kind;
      });
      setCounts((c) => {
        const next = { ...tally.current, dead: waiting.current.length };
        return c.delivered === next.delivered && c.retried === next.retried && c.dead === next.dead ? c : next;
      });
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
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
