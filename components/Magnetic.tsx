"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { gsap, prefersReducedMotion } from "@/lib/motion";

/** Leans a control up to a few pixels toward a mouse. For one or two key actions only. */
export function Magnetic({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const move = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || prefersReducedMotion()) return;
    const box = ref.current!.getBoundingClientRect();
    gsap.to(ref.current!.firstElementChild, {
      x: (event.clientX - box.left - box.width / 2) * 0.16,
      y: (event.clientY - box.top - box.height / 2) * 0.28,
      duration: 0.25,
      ease: "power3.out",
      overwrite: true,
    });
  };
  const leave = () =>
    gsap.to(ref.current!.firstElementChild, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.45)", overwrite: true });
  return (
    <span ref={ref} onPointerMove={move} onPointerLeave={leave} style={{ display: "inline-block" }}>
      {children}
    </span>
  );
}
