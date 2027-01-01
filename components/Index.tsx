"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { disturb } from "@/lib/signal";
import styles from "./Index.module.css";

type Chapter = { name: string; detail: string };

/**
 * The editorial index. Watches every [data-chapter] on the page and reports the
 * one crossing the middle of the viewport: its label and its palette. Also holds
 * the way back to the top, which appears after the first screen.
 */
export function Index() {
  const pathname = usePathname();
  const marker = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLAnchorElement>(null);
  const [chapter, setChapter] = useState<Chapter>({ name: "", detail: "" });

  useEffect(() => {
    const root = document.documentElement;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.find((e) => e.isIntersecting);
        if (!entry) return;
        const { chapter: name = "", detail = "", theme = "dark" } = (entry.target as HTMLElement).dataset;
        setChapter({ name, detail });
        // Fading the palette would restyle the whole page every frame. It cuts
        // instead, and the strings take the hit.
        if ((root.dataset.theme ?? "dark") !== theme) {
          root.dataset.theme = theme;
          disturb(9);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    document.querySelectorAll("[data-chapter]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const range = document.documentElement.scrollHeight - window.innerHeight;
      const progress = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
      marker.current?.style.setProperty("--progress", progress.toFixed(4));
      top.current?.toggleAttribute("data-shown", window.scrollY > window.innerHeight);
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, [pathname]);

  // A jump, not a glide: gliding would run every scene on the page backwards.
  const rewind = (event: MouseEvent) => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: "instant" });
    document.getElementById("main")!.focus({ preventScroll: true });
    disturb(9);
  };

  return (
    <>
      <div className={styles.index} aria-hidden="true">
        <div ref={marker} className={styles.marker}>
          <p key={chapter.name + chapter.detail} className={styles.label}>
            <b>{chapter.name}</b>
            <span>{chapter.detail}</span>
          </p>
        </div>
      </div>
      <a ref={top} href="#top" className={styles.top} onClick={rewind} aria-label="Back to top">
        Top
      </a>
    </>
  );
}
