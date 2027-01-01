"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { useReducedMotion } from "@/lib/motion";
import { whenOpened } from "@/lib/opening";
import { onSignal, signal } from "@/lib/signal";
import styles from "./SignalField.module.css";

const STEP = 22; // px between points on a string
const LIMIT = 26; // max sideways travel, about 2% of a laptop viewport
const TENSION = 0.24;
const DAMPING = 0.955;
const REACH = 110; // how far the pointer pushes strings aside, in px

type String_ = { x: number; u: Float32Array; v: Float32Array };

/**
 * The layout grid, drawn as strings under tension. Strings bow away from the
 * pointer, crossing one plucks it, scrolling shakes all of them, and the
 * contact chapter bends them to a focus. The loop stops once all is at rest.
 *
 * CSS draws the same lines in the same places from the first paint. The canvas
 * takes over once they are all in, and the opening (if any) has given back the
 * four it borrowed.
 */
export function SignalField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current!;
    const grid = gridRef.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let strings: String_[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let lastScroll = window.scrollY;
    let colours = { line: "", signal: "" };
    let live = false;
    const pointer = { x: -999, y: -999 };
    let readoutFrame = 0;

    const readColours = () => {
      const css = getComputedStyle(canvas);
      colours = { line: css.color, signal: css.outlineColor };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.ceil(height / STEP) + 2;
      strings = Array.from(grid.children)
        .filter((cell) => (cell as HTMLElement).offsetParent !== null || cell.clientHeight > 0)
        .map((cell) => ({
          x: cell.getBoundingClientRect().left,
          u: new Float32Array(count),
          v: new Float32Array(count),
        }));
      readColours();
      wake();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const { gather, focus } = signal;
      strings.forEach((string, index) => {
        ctx.beginPath();
        for (let i = 0; i < string.u.length; i++) {
          const y = i * STEP;
          const pull = gather > 0 && focus.y > 0 ? 1 - (gather * y) / focus.y : 1;
          const x = (gather > 0 ? focus.x + (string.x - focus.x) * pull : string.x) + string.u[i];
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = index === 0 ? colours.signal : colours.line;
        ctx.lineWidth = index === 0 && gather === 0 ? 2 : 1;
        ctx.stroke();
      });
    };

    const simulate = () => {
      const scroll = window.scrollY;
      const speed = Math.max(-60, Math.min(60, scroll - lastScroll));
      lastScroll = scroll;
      const shake = signal.impulse + Math.abs(speed) * 0.014;
      signal.impulse = 0;
      let energy = 0;
      let peak = 0;
      for (const { x, u, v } of strings) {
        const last = u.length - 1;
        if (shake > 0.05) {
          // Scrolling down disturbs the lower half, scrolling up the upper half.
          const from = speed < 0 ? 0.05 : 0.45;
          const at = Math.floor((from + Math.random() * 0.5) * last);
          const kick = (Math.random() - 0.5) * 2 * Math.min(shake, 9);
          for (let k = -3; k <= 3; k++) {
            if (v[at + k] !== undefined) v[at + k] += kick * (1 - Math.abs(k) / 4);
          }
        }
        const dx = x - pointer.x;
        const push = Math.abs(dx) < REACH * 2 ? Math.sign(dx || 1) * 0.11 * Math.exp(-((dx / REACH) ** 2)) : 0;
        for (let i = 1; i < last; i++) {
          const near = push ? push * Math.exp(-(((i * STEP - pointer.y) / REACH) ** 2)) : 0;
          v[i] = (v[i] + (u[i - 1] + u[i + 1] - 2 * u[i]) * TENSION - u[i] * 0.004 + near) * DAMPING;
        }
        for (let i = 1; i < last; i++) {
          u[i] = Math.max(-LIMIT, Math.min(LIMIT, u[i] + v[i]));
          energy = Math.max(energy, Math.abs(v[i]));
          peak = Math.max(peak, Math.abs(u[i]));
        }
      }
      if (readoutFrame++ % 5 === 0) report(peak);
      if (energy < 0.02) report(peak < 0.5 ? 0 : peak);
      return energy;
    };

    // The hero prints the largest deflection, measured here.
    const report = (peak: number) => {
      const readout = document.querySelector("[data-deflection]");
      if (readout) readout.textContent = peak.toFixed(1);
    };

    const loop = () => {
      frame = 0;
      const energy = reduced ? 0 : simulate();
      draw();
      canvas.dataset.live = "";
      if (energy > 0.02) frame = requestAnimationFrame(loop);
    };

    function wake() {
      if (live && !frame && !document.hidden) frame = requestAnimationFrame(loop);
    }

    let pointerX = -1;
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const from = pointerX;
      pointerX = event.clientX;
      if (reduced) return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      wake();
      if (from < 0) return;
      const travel = pointerX - from;
      for (const { x, v } of strings) {
        if ((from - x) * (pointerX - x) > 0 || travel === 0) continue;
        const at = Math.round(event.clientY / STEP);
        const kick = Math.max(-7, Math.min(7, travel * 0.22));
        for (let k = -2; k <= 2; k++) {
          if (v[at + k] !== undefined) v[at + k] += kick * (1 - Math.abs(k) / 3);
        }
      }
    };
    const onLeave = () => {
      pointer.x = pointer.y = -999;
      wake();
    };

    const themes = new MutationObserver(() => {
      readColours();
      wake();
    });
    themes.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    const offSignal = onSignal(wake);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", wake);

    // The pluck also hides any difference between a CSS line and a drawn one.
    let stopped = false;
    const cancel = whenOpened(async () => {
      await Promise.allSettled(grid.getAnimations({ subtree: true }).map((line) => line.finished));
      if (stopped) return;
      live = true;
      if (!reduced) signal.impulse = 9;
      wake();
    });

    return () => {
      stopped = true;
      cancel();
      cancelAnimationFrame(frame);
      themes.disconnect();
      sizes.disconnect();
      offSignal();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [reduced]);

  return (
    <div className={styles.field} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.canvas} />
      <div ref={gridRef} className={`grid ${styles.probe}`}>
        <i className={styles.rail} />
        {Array.from({ length: 12 }, (_, i) => (
          <i key={i} data-line style={{ "--from-centre": Math.abs(i - 5.5) } as CSSProperties} />
        ))}
      </div>
    </div>
  );
}
