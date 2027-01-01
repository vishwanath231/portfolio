"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/motion";
import styles from "./Cursor.module.css";

/**
 * A caption that follows a mouse over anything with [data-cursor]. The native
 * cursor stays as it is; this only says what a click will do.
 */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current!;
    if (!window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const x = gsap.quickTo(el, "x", { duration: 0.25, ease: "power3.out" });
    const y = gsap.quickTo(el, "y", { duration: 0.25, ease: "power3.out" });
    let shown = false;
    let last: PointerEvent | null = null;
    const move = (event: PointerEvent) => {
      last = event;
      const label = (event.target as Element | null)?.closest?.<HTMLElement>("[data-cursor]")?.dataset.cursor;
      const near = event.clientX > window.innerWidth - 220;
      const px = event.clientX + (near ? -el.offsetWidth - 14 : 18);
      if (label && !shown) {
        x(px, px);
        y(event.clientY + 18, event.clientY + 18);
      } else {
        x(px);
        y(event.clientY + 18);
      }
      shown = Boolean(label);
      if (label && el.textContent !== label) el.textContent = label;
      el.toggleAttribute("data-shown", shown);
    };
    const hide = () => {
      shown = false;
      el.removeAttribute("data-shown");
    };
    // A click can change what the next click does, so read the label again.
    const clicked = () => window.setTimeout(() => last && move(last), 60);
    window.addEventListener("click", clicked);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", hide, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    return () => {
      window.removeEventListener("click", clicked);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", hide);
      document.documentElement.removeEventListener("pointerleave", hide);
    };
  }, []);

  return <div ref={ref} className={styles.cursor} aria-hidden="true" />;
}
