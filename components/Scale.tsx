"use client";

import { useRef, type ReactNode } from "react";
import { duration, ease, gsap, playOnce, useScene } from "@/lib/motion";

/** Draws every [data-bar] inside from left to right as it comes into view. */
function grow(root: HTMLElement) {
  const undo = Array.from(root.querySelectorAll<HTMLElement>("[data-bar]")).map((bar) =>
    playOnce(
      bar.parentElement!,
      () => { bar.style.transform = "scaleX(0)"; },
      () => gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: duration.major, ease: ease.out }),
      () => { bar.style.transform = ""; },
    ),
  );
  return () => undo.forEach((fn) => fn());
}

export function Scale({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useScene(ref, grow);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
