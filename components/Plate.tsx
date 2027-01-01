"use client";

import { useRef, type ReactNode } from "react";
import type { Project } from "@/content/portfolio";
import { ease, gsap, useScene } from "@/lib/motion";
import styles from "./Plate.module.css";

const arriving = (trigger: Element, end = "top 12%") => ({
  trigger,
  start: "top bottom",
  // clamp(): plates near the end of a page still finish opening.
  end: `clamp(${end})`,
  scrub: true,
});

/** An off-centre crop that opens to the full frame as it grows into place. */
function mask(root: HTMLElement) {
  gsap.fromTo(
    root.querySelector("[data-frame]"),
    { scale: 0.78, clipPath: "inset(6% 34% 30% 8%)" },
    { scale: 1, clipPath: "inset(0% 0% 0% 0%)", ease: ease.scrub, scrollTrigger: arriving(root) },
  );
}

/** A spectrograph slit that widens. */
function slit(root: HTMLElement) {
  gsap.fromTo(
    root.querySelector("[data-frame]"),
    { clipPath: "inset(0% 74% 0% 22%)" },
    { clipPath: "inset(0% 0% 0% 0%)", ease: "power1.in", scrollTrigger: arriving(root, "top 30%") },
  );
}

/** Starts tilted and set back behind the page, then settles onto it. */
function depth(root: HTMLElement, isDesktop: boolean) {
  gsap.fromTo(
    root.querySelector("[data-frame]"),
    { rotateX: isDesktop ? 16 : 8, rotateY: isDesktop ? -12 : 0, z: isDesktop ? -320 : -120 },
    { rotateX: 0, rotateY: 0, z: 0, ease: ease.scrub, scrollTrigger: arriving(root, "top 20%") },
  );
}

/**
 * The project number is cut out of the page; scrolling moves through the stem
 * of its first digit until the demo behind fills the frame.
 */
function aperture(root: HTMLElement) {
  const frame = root.querySelector<HTMLElement>("[data-frame]")!;
  const clip = root.querySelector<SVGClipPathElement>("clipPath")!;
  const glyph = clip.querySelector("text")!;
  // Text inside a clipPath is never rendered, so measure its twin.
  const twin = root.querySelector<SVGTextElement>("[data-measure]")!;
  const state = { t: 0 };
  let near = false;

  const render = () => {
    if (!near) return;
    if (state.t >= 1) {
      frame.style.clipPath = "none";
      return;
    }
    const size = parseFloat(getComputedStyle(twin).fontSize);
    const width = twin.getComputedTextLength();
    const centre = { x: frame.clientWidth / 2, y: frame.clientHeight / 2 };
    // Glyph space: baseline origin at 0,0. The stem of the "0" sits about a
    // tenth of an em in, halfway up the cap height.
    const stem = { x: size * 0.11, y: size * -0.345 };
    const from = { x: centre.x - width / 2 + stem.x, y: centre.y };
    const x = from.x + (centre.x - from.x) * state.t;
    const scale = Math.pow(34, state.t);
    glyph.setAttribute("transform", `translate(${x} ${centre.y}) scale(${scale}) translate(${-stem.x} ${-stem.y})`);
    frame.style.clipPath = `url(#${clip.id})`;
  };

  // Browsers count clip text as visible wherever it is, so cut it only when close.
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      near = true;
      observer.disconnect();
      render();
    },
    { rootMargin: "60% 0px" },
  );
  observer.observe(root);

  const timeline = gsap.timeline({
    // Opens on the way in, so the page is held still for less than half a screen.
    scrollTrigger: { trigger: root, start: "top 55%", end: "bottom bottom", scrub: true, onRefresh: render },
  });
  timeline.to(state, { t: 1, duration: 0.8, ease: "power1.in", onUpdate: render }).to({}, { duration: 0.12 });
  return () => {
    observer.disconnect();
    frame.style.clipPath = "";
  };
}

const scenes = { mask, slit, depth, aperture };

type Props = {
  reveal: Project["reveal"];
  children: ReactNode;
  /** Plate number, required by the aperture reveal. */
  number?: string;
  className?: string;
};

/** A frame for a project demo, with one of four scroll-driven arrivals. */
export function Plate({ reveal, children, number, className = "" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useScene(ref, scenes[reveal]);

  return (
    <div ref={ref} className={`${styles.plate} ${styles[reveal] ?? ""} ${className}`}>
      <div className={styles.stage}>
        <div className={styles.frame} data-frame data-flight>
          {children}
        </div>
        {reveal === "aperture" && number && <Aperture number={number} />}
      </div>
    </div>
  );
}

function Aperture({ number }: { number: string }) {
  return (
    <svg className={styles.cutout} aria-hidden="true">
      <clipPath id={`aperture-${number}`}>
        <text>{number}</text>
      </clipPath>
      <text data-measure>{number}</text>
    </svg>
  );
}
