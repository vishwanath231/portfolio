"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { gsap } from "@/lib/motion";
import { isOpening } from "@/lib/opening";
import { lineUnits } from "@/lib/type";
import styles from "./Hero.module.css";

const NARROW = 62;
const WIDE = 125;
const SWELL = 52; // how much wider the letter under the pointer gets

/**
 * The name as an instrument: letters near the pointer widen along the font's
 * width axis and the rest give way, so the line always fills its measure.
 */
export function KineticName({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const line = ref.current!;
    const query = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (min-width: 768px) and (orientation: landscape) and (prefers-reduced-motion: no-preference)",
    );
    if (!query.matches) return;
    const letters = Array.from(line.querySelectorAll<HTMLElement>("[data-letter]"));
    let glyphs: { min: number; slope: number; centre: number }[] = [];
    let total = 0;

    const measure = () => {
      const widths = (stretch: number) => {
        letters.forEach((l) => { l.style.fontStretch = `${stretch}%`; });
        return letters.map((l) => l.getBoundingClientRect().width);
      };
      total = line.parentElement!.clientWidth;
      const min = widths(NARROW);
      const max = widths(WIDE);
      let x = 0;
      const sum = min.reduce((a, b) => a + b, 0);
      glyphs = min.map((w, i) => {
        const share = (w / sum) * total;
        x += share;
        return { min: w, slope: (max[i] - w) / (WIDE - NARROW), centre: x - share / 2 };
      });
      letters.forEach((l) => { l.style.fontStretch = ""; });
    };

    const pointer = { x: 0, swell: 0 };
    const apply = () => {
      const sigma = total / 7;
      const swell = glyphs.map((g) => SWELL * Math.exp(-(((g.centre - pointer.x) / sigma) ** 2)));
      const spare = total - glyphs.reduce((a, g) => a + g.min, 0);
      const slopes = glyphs.reduce((a, g) => a + g.slope, 0);
      const wanted = glyphs.reduce((a, g, i) => a + g.slope * swell[i], 0);
      // Never ask for more width than the other letters can give up.
      const strength = Math.min(pointer.swell, wanted ? spare / wanted : 0);
      const base = NARROW + (spare - wanted * strength) / slopes;
      letters.forEach((l, i) => {
        l.style.fontStretch = `${Math.min(WIDE, Math.max(NARROW, base + swell[i] * strength)).toFixed(1)}%`;
      });
    };

    const toX = gsap.quickTo(pointer, "x", { duration: 0.5, ease: "power3.out", onUpdate: apply });
    const toSwell = gsap.quickTo(pointer, "swell", { duration: 0.6, ease: "power3.out", onUpdate: apply });
    const hero = line.closest("section")!;
    const move = (event: PointerEvent) => {
      // The initial is on its way to where the V is now.
      if (isOpening()) return;
      if (!glyphs.length) measure();
      const x = event.clientX - line.getBoundingClientRect().left;
      if (pointer.swell < 0.02) pointer.x = x;
      toX(x);
      toSwell(1);
    };
    const leave = () => toSwell(0);
    const resize = () => {
      glyphs = [];
      letters.forEach((l) => { l.style.fontStretch = ""; });
    };
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", leave);
    window.addEventListener("resize", resize);
    return () => {
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
      window.removeEventListener("resize", resize);
      gsap.killTweensOf(pointer);
    };
  }, []);

  return (
    <span ref={ref} className={styles.first} style={{ "--n": lineUnits(text.toUpperCase()) } as CSSProperties} aria-hidden="true">
      {[...text].map((letter, i) => (
        <span key={i} data-letter style={{ "--i": i } as CSSProperties}>
          {letter}
        </span>
      ))}
    </span>
  );
}
