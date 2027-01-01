"use client";

import { useRef } from "react";
import { site } from "@/content/portfolio";
import { ScrollTrigger, useScene } from "@/lib/motion";
import { createPortrait, type Picture } from "@/lib/portrait";
import { idle } from "@/lib/settle";
import styles from "./Portrait.module.css";

/** The files scripts/make-portrait.mjs saves. */
const files = [480, 828, 1123].map((w) => `/media/portrait-${w}.avif ${w}w`).join(", ");

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/**
 * Scrolling turns the print into the photograph; the pointer is the lamp. Draws
 * only while something is changing, and only while the stage is on screen.
 */
function develop(root: HTMLElement) {
  const q = <T extends Element>(name: string) => root.querySelector<T & HTMLElement>(`[data-${name}]`)!;
  const frame = q("frame-portrait");
  const canvas = q<HTMLCanvasElement>("canvas") as unknown as HTMLCanvasElement;
  const type = q("backdrop");
  const readout = q("readout");
  const photo = frame.querySelector("img")!;

  let picture: Picture | null = null;
  let stopped = false;
  let visible = false;
  let request = 0;
  let last = 0;
  let pitch = 6;
  const goal = { enter: 0, scroll: 0 };
  const now = { enter: 0, scroll: 0, light: [0.9, 0.2] as [number, number], lean: [0, 0] as [number, number] };
  /** Pointer in photo space, or null when the lamp follows the scroll. */
  let pointer: { x: number; y: number } | null = null;

  const draw = (time: number) => {
    request = 0;
    if (!picture || !visible || document.hidden) return;
    const frames = Math.min(4, last ? (time - last) / 16.7 : 1);
    last = time;
    const ease = 1 - 0.86 ** frames;
    let moving = false;
    const toward = (from: number, to: number) => {
      const next = from + (to - from) * ease;
      if (Math.abs(to - next) < 0.0008) return to;
      moving = true;
      return next;
    };
    now.enter = toward(now.enter, goal.enter);
    now.scroll = toward(now.scroll, goal.scroll);
    // Without a pointer, scrolling carries the lamp over the head from right to left.
    const turn = -0.35 - now.scroll * 2.4;
    const lamp = pointer ?? { x: 0.5 + Math.cos(turn) * 0.62, y: 0.4 + Math.sin(turn) * 0.5 };
    now.light = [toward(now.light[0], lamp.x), toward(now.light[1], lamp.y)];
    const lean = pointer ? [(pointer.x - 0.5) * -0.022, (pointer.y - 0.5) * -0.012] : [0, 0];
    now.lean = [toward(now.lean[0], lean[0]), toward(now.lean[1], lean[1])];
    if (picture.relax(frames)) moving = true;

    const colour = clamp((now.scroll - 0.22) / 0.56);
    // Grain holds still when the picture does.
    picture.draw({ enter: now.enter, colour, light: now.light, lean: now.lean, seed: Math.floor(time / 80) % 97 }, pitch);
    type.style.transform = `translate3d(${(now.lean[0] * -160 - now.scroll * 46).toFixed(2)}%, ${(now.lean[1] * -260).toFixed(2)}%, 0)`;
    const percent = `${Math.round(colour * 100)}%`;
    if (readout.textContent !== percent) readout.textContent = percent;
    if (moving) request = requestAnimationFrame(draw);
    else last = 0;
  };
  const wake = () => {
    if (!request && picture && visible) request = requestAnimationFrame(draw);
  };

  const resize = () => {
    const scale = Math.min(window.devicePixelRatio || 1, 1.5);
    const { clientWidth: w, clientHeight: h } = frame;
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    // Finer on phones, and whole device pixels so the dots stay even.
    pitch = Math.max(4, Math.round(Math.min(5, w / 92) * scale));
    wake();
  };

  const start = async () => {
    await idle();
    photo.loading = "eager";
    // If this fails, the photograph stays as a plain image.
    const made = await photo.decode().then(idle).then(() => (stopped ? null : createPortrait(canvas, photo))).catch(() => null);
    delete root.dataset.waiting;
    if (stopped || !made) return;
    picture = made;
    resize();
    sizes.observe(frame);
    root.dataset.live = "";
  };

  const watcher = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    if (visible) begin();
    wake();
  });
  // It stands right below the first screen, so building it with the page would
  // hold up loading. The visitor's first move is early enough.
  const signs = ["scroll", "pointermove", "touchstart", "keydown"];
  let begun = false;
  function begin() {
    if (begun) return;
    begun = true;
    signs.forEach((sign) => window.removeEventListener(sign, begin));
    approach.observe(frame);
  }
  signs.forEach((sign) => window.addEventListener(sign, begin, { passive: true }));
  root.dataset.waiting = "";
  watcher.observe(frame);
  // Fetch the photograph and build the picture shortly before it is needed, in the gaps between other work.
  const approach = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      approach.disconnect();
      void start();
    },
    { rootMargin: "100% 0px" },
  );
  const sizes = new ResizeObserver(resize);

  const triggers = [
    ScrollTrigger.create({
      trigger: root,
      start: "top 75%",
      end: "top top",
      onUpdate: (self) => { goal.enter = self.progress; wake(); },
      onRefresh: (self) => { goal.enter = self.progress; wake(); },
    }),
    ScrollTrigger.create({
      trigger: root,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => { goal.scroll = self.progress; wake(); },
      onRefresh: (self) => { goal.scroll = self.progress; wake(); },
    }),
  ];

  let before: { x: number; y: number } | null = null;
  const move = (event: PointerEvent) => {
    if (!picture || !visible) return;
    const box = frame.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    if (before) {
      const dx = Math.max(-0.03, Math.min(0.03, (x - before.x) * 0.45));
      const dy = Math.max(-0.03, Math.min(0.03, (y - before.y) * 0.45));
      if (x > -0.1 && x < 1.1 && y > -0.1 && y < 1.1) picture.push(x, y, dx, dy);
    }
    before = { x, y };
    pointer = { x: Math.max(-0.5, Math.min(1.3, x)), y: Math.max(-0.2, Math.min(1.1, y)) };
    wake();
  };
  const leave = () => {
    pointer = before = null;
    wake();
  };
  const section = root.parentElement!;
  section.addEventListener("pointermove", move, { passive: true });
  section.addEventListener("pointerdown", move, { passive: true });
  section.addEventListener("pointerleave", leave);
  section.addEventListener("pointercancel", leave);
  document.addEventListener("visibilitychange", wake);
  const lost = (event: Event) => {
    event.preventDefault();
    picture = null;
    delete root.dataset.live;
  };
  canvas.addEventListener("webglcontextlost", lost);

  return () => {
    stopped = true;
    cancelAnimationFrame(request);
    triggers.forEach((t) => t.kill());
    [watcher, approach, sizes].forEach((o) => o.disconnect());
    section.removeEventListener("pointermove", move);
    section.removeEventListener("pointerdown", move);
    section.removeEventListener("pointerleave", leave);
    section.removeEventListener("pointercancel", leave);
    document.removeEventListener("visibilitychange", wake);
    canvas.removeEventListener("webglcontextlost", lost);
    signs.forEach((sign) => window.removeEventListener(sign, begin));
    delete root.dataset.live;
    delete root.dataset.waiting;
    type.style.transform = "";
    picture = null;
  };
}

/**
 * The portrait as an exhibit: the person stands in front of the type and the
 * strings, first as a print, then in colour. There is no frame. The real image
 * is always in the page, and is all there is with reduced motion, without
 * JavaScript or without WebGL.
 */
export function Portrait() {
  const ref = useRef<HTMLDivElement>(null);
  useScene(ref, develop);

  return (
    <div ref={ref} className={styles.track}>
      <div className={styles.stage}>
        <p className={styles.backdrop} data-backdrop aria-hidden="true">Full-Stack</p>
        <figure className={styles.figure}>
          <div className={styles.frame} data-frame-portrait>
            <picture>
              {/* Phones are told less than the full width: the canvas draws 1.5 pixels per point at most. */}
              <source type="image/avif" srcSet={files} sizes="(max-width: 767px) 64vw, 46rem" />
              <img src={site.portrait.src} alt={site.portrait.alt} loading="lazy" decoding="async" />
            </picture>
            <canvas data-canvas aria-hidden="true" />
          </div>
          <figcaption className={`note ${styles.caption}`}>
            <span>{site.name.first} {site.name.last}, {site.role}</span>
            <span className={styles.state} aria-hidden="true">Colour <span data-readout>100%</span></span>
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
