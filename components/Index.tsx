"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { disturb } from "@/lib/signal";
import styles from "./Index.module.css";

type Chapter = { name: string; detail: string };

/**
 * The editorial index. Watches every [data-chapter] on the page and reports the
 * one crossing the middle of the viewport: its label and its palette.
 */
export function Index() {
  const pathname = usePathname();
  const marker = useRef<HTMLDivElement>(null);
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

  return (
    <div className={styles.index} aria-hidden="true">
      <div ref={marker} className={styles.marker}>
        <p key={chapter.name + chapter.detail} className={styles.label}>
          <b>{chapter.name}</b>
          <span>{chapter.detail}</span>
        </p>
      </div>
    </div>
  );
}
