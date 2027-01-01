"use client";

import { useEffect, useRef, useState } from "react";
import { capabilities, plateNumber, projects, uses } from "@/content/portfolio";
import { gsap, prefersReducedMotion } from "@/lib/motion";
import { ProjectLink } from "./Transition";
import styles from "./Capabilities.module.css";

type Focus = { tech: string } | { project: number } | null;

/**
 * Every technology, tied to the projects it was used on. Choosing one strings
 * lines from the word to those projects; choosing a project lights its stack.
 * The small numbers say the same thing without any interaction.
 */
export function Capabilities() {
  const ref = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<Focus>(null);
  const [pinned, setPinned] = useState<Focus>(null);
  const focus = hover ?? pinned;
  const tech = focus && "tech" in focus ? focus.tech : null;
  const project = focus && "project" in focus ? focus.project : null;

  useEffect(() => {
    const root = ref.current!;
    const paths = Array.from(svg.current!.children) as SVGPathElement[];
    if (!tech) {
      paths.forEach((p) => p.setAttribute("d", ""));
      return;
    }
    const draw = (animate: boolean) => {
      const origin = root.getBoundingClientRect();
      const groups = root.firstElementChild!.getBoundingClientRect().right;
      const from = root.querySelector(`[data-tech="${CSS.escape(tech)}"]`)!.getBoundingClientRect();
      projects.forEach((p, i) => {
        const path = paths[i];
        if (!uses(p, tech)) return path.setAttribute("d", "");
        const to = root.querySelector(`[data-target="${i}"]`)!.getBoundingClientRect();
        // Leave along the gap under the word, so lines never strike through text.
        const a = [from.left - origin.left, from.bottom - origin.top + 1];
        const b = [to.left - origin.left - 10, to.top + to.height / 2 - origin.top];
        const turn = groups - origin.left;
        const bend = (b[0] - turn) * 0.5;
        path.setAttribute("d", `M${a[0]} ${a[1]}H${turn}C${turn + bend} ${a[1]} ${b[0] - bend} ${b[1]} ${b[0]} ${b[1]}`);
        gsap.killTweensOf(path);
        if (animate && !prefersReducedMotion())
          gsap.fromTo(path, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.45, delay: i * 0.05, ease: "power3.out" });
        else gsap.set(path, { strokeDashoffset: 0 });
      });
    };
    draw(true);
    const again = () => draw(false);
    window.addEventListener("scroll", again, { passive: true });
    window.addEventListener("resize", again);
    return () => {
      window.removeEventListener("scroll", again);
      window.removeEventListener("resize", again);
    };
  }, [tech]);

  const matches = tech ? projects.filter((p) => uses(p, tech)) : [];

  return (
    <section id="capabilities" data-late className={`grid ${styles.capabilities}`} data-chapter="06" data-detail="Capabilities">
      <h2 className={styles.heading}>What I build with, and where I used it</h2>

      <div ref={ref} className={styles.system} data-focused={focus ? "" : undefined}>
        <div className={styles.groups}>
          {capabilities.map(({ group, items }) => (
            <section key={group} aria-label={group}>
              <h3 className="note">{group}</h3>
              <ul>
                {items.map((item) => {
                  const used = projects.map((p, i) => (uses(p, item) ? i : -1)).filter((i) => i >= 0);
                  const lit = tech === item || (project !== null && used.includes(project));
                  return (
                    <li key={item}>
                      <button
                        type="button"
                        data-tech={item}
                        data-lit={lit || undefined}
                        aria-pressed={pinned !== null && "tech" in pinned && pinned.tech === item}
                        onPointerEnter={(e) => e.pointerType === "mouse" && setHover({ tech: item })}
                        onPointerLeave={() => setHover(null)}
                        onFocus={(e) => e.currentTarget.matches(":focus-visible") && setHover({ tech: item })}
                        onBlur={() => setHover(null)}
                        onClick={() => setPinned((p) => (p && "tech" in p && p.tech === item ? null : { tech: item }))}
                      >
                        {item}
                        {used.length > 0 && (
                          <sup>
                            <span className="sr-only">, used on project </span>
                            {used.map((i) => i + 1).join(" ")}
                          </sup>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>

        <div className={styles.projects}>
          <ol>
            {projects.map((p, i) => (
              <li key={p.slug} data-lit={(tech && uses(p, tech)) || project === i || undefined}>
                <ProjectLink
                  href={`/work/${p.slug}`}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setHover({ project: i })}
                  onPointerLeave={() => setHover(null)}
                  onFocus={(e) => e.currentTarget.matches(":focus-visible") && setHover({ project: i })}
                  onBlur={() => setHover(null)}
                >
                  <b data-target={i}>{plateNumber(i)}</b>
                  <span>{p.short}</span>
                </ProjectLink>
              </li>
            ))}
          </ol>
          <p className={`note ${styles.status}`} aria-live="polite">
            {tech
              ? matches.length
                ? `${tech}: used on ${matches.map((p) => p.short).join(", ")}`
                : `${tech}: in my toolkit, not part of these four projects`
              : project !== null
                ? `${projects[project].short}: ${projects[project].stack.length} technologies`
                : "Choose a technology to see where it was used"}
          </p>
        </div>

        <svg ref={svg} className={styles.strings} aria-hidden="true">
          {projects.map((p) => (
            <path key={p.slug} pathLength={1} />
          ))}
        </svg>
      </div>
    </section>
  );
}
