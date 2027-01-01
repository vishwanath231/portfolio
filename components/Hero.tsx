"use client";

import { useRef } from "react";
import { fullName, site } from "@/content/portfolio";
import { ease, gsap, useScene } from "@/lib/motion";
import { JumpLink } from "./JumpLink";
import { KineticName } from "./KineticName";
import { Magnetic } from "./Magnetic";
import styles from "./Hero.module.css";

/** Hands over to the portrait: the name closes like a shutter while the strips open. */
function leave(root: HTMLElement) {
  const q = gsap.utils.selector(root);
  // On portrait screens the name runs upwards, so it closes from its far end.
  const upright = getComputedStyle(q("[data-name]")[0]).writingMode !== "horizontal-tb";
  const closed = upright ? "inset(55% 0% 0% 0%)" : "inset(0% 0% 55% 0%)";
  gsap
    .timeline({
      defaults: { ease: ease.scrub, duration: 1 },
      scrollTrigger: { trigger: root, start: "top top", end: "bottom 15%", scrub: true, invalidateOnRefresh: true },
    })
    .to(q("[data-name]"), { scale: 0.86, y: () => window.innerHeight * 0.16, clipPath: closed }, 0)
    .to(q("[data-initial]"), { y: () => -window.innerHeight * 0.12 }, 0)
    .to(q("[data-statement]"), { y: () => -window.innerHeight * 0.05 }, 0);
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  useScene(ref, leave);
  const { first, last } = site.name;

  return (
    <section ref={ref} className={`grid ${styles.hero}`} data-chapter={site.role}>
      <div className={styles.inner}>
        <div className={`note ${styles.notes}`}>
          <p>
            {site.role}, {site.employer}
            <br />
            {site.location.city}, {site.location.country}
          </p>
          <p className={styles.focus}>{site.focus.join(" / ")}</p>
          <p className={styles.readout}>
            String deflection <span data-deflection>0.0</span> px
          </p>
        </div>

        <h1 className={styles.name} aria-label={fullName}>
          <span data-name className={styles.nameLine}>
            <KineticName text={first} />
          </span>{" "}
          <span className={styles.last} data-initial aria-hidden="true">
            <span>{last}</span>
          </span>
        </h1>

        <div className={styles.statement} data-statement>
          <p className={styles.tagline}>
            {site.tagline.map((line) => (
              <span key={line}>{line} </span>
            ))}
          </p>
          <p className={`prose ${styles.intro}`}>{site.intro}</p>
          <div className={styles.actions}>
            <Magnetic>
              <JumpLink href="/#work" className={styles.primary}>Explore projects</JumpLink>
            </Magnetic>
            <a href={site.resume} download className={styles.secondary}>Download resume (PDF)</a>
          </div>
        </div>
      </div>
    </section>
  );
}
