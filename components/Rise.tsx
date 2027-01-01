"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { duration, ease, gsap, playOnce, useScene } from "@/lib/motion";

function rise(root: HTMLElement) {
  const lines = Array.from(root.querySelectorAll<HTMLElement>("[data-line] > span"));
  const set = (transform: string) => lines.forEach((line) => { line.style.transform = transform; });
  return playOnce(
    root,
    () => set("translateY(115%)"),
    () => gsap.fromTo(lines, { yPercent: 115, y: 0 }, { yPercent: 0, duration: duration.reveal, ease: ease.out, stagger: 0.07 }),
    () => set(""),
  );
}

/** Lines of large type that come up from behind their own baseline, once. */
export function Rise({ as: Tag = "p", lines, className, id }: { as?: ElementType; lines: ReactNode[]; className?: string; id?: string }) {
  const ref = useRef<HTMLElement>(null);
  useScene(ref, rise);
  return (
    <Tag ref={ref} className={className} id={id}>
      {lines.map((line, i) => (
        <span key={i} data-line style={{ display: "block", overflowY: "clip", paddingBlock: "0.12em", marginBlock: "-0.12em" }}>
          <span style={{ display: "block" }}>{line}</span>{" "}
        </span>
      ))}
    </Tag>
  );
}
