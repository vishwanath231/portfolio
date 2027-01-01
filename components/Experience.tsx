import type { CSSProperties } from "react";
import { formatMonth, formatPeriod, history } from "@/content/portfolio";
import { Rise } from "./Rise";
import { Scale } from "./Scale";
import styles from "./Experience.module.css";

const toMonths = ([year, month]: [number, number]) => year * 12 + month - 1;

/**
 * Work and study drawn to scale: a bar's position and length are its dates.
 * The current role has no end, so its bar runs off the page. The ends of the
 * scale are marked, and so are the two ends of the current role.
 */
export function Experience() {
  const start = toMonths(history[0].start);
  const built = new Date();
  const end = toMonths([built.getFullYear(), built.getMonth() + 1]) + 1;
  const share = (months: number) => `${((months / (end - start)) * 100).toFixed(3)}%`;
  // A year that has only just begun has no room for its label.
  const years = Array.from({ length: built.getFullYear() - history[0].start[0] + 1 }, (_, i) => history[0].start[0] + i).filter(
    (year) => toMonths([year, 1]) > start && end - toMonths([year, 1]) > 8,
  );

  return (
    <section id="experience" tabIndex={-1} data-late className={`grid ${styles.experience}`} data-chapter="Experience" data-theme="paper">
      <Rise as="h2" className={styles.heading} lines={["Experience,", "drawn to scale"]} />

      <Scale className={styles.chart}>
        <div className={`note ${styles.ends}`} aria-hidden="true">
          <p><b>Start</b> {formatMonth(history[0].start)}</p>
          <p><b>Present</b></p>
        </div>
        <div className={`note ${styles.years}`} aria-hidden="true">
          {years.map((year) => (
            <span key={year} style={{ left: share(toMonths([year, 1]) - start) }}>{year}</span>
          ))}
        </div>
        <ol>
          {[...history].reverse().map((period) => (
            <li
              key={period.place}
              data-kind={period.kind}
              data-open={period.end ? undefined : ""}
              style={
                {
                  "--from": share(toMonths(period.start) - start),
                  "--length": share((period.end ? toMonths(period.end) + 1 : end) - toMonths(period.start)),
                } as CSSProperties
              }
            >
              <div className={styles.bar} aria-hidden="true">
                <i data-bar />
                {!period.end && (
                  <p className="note">
                    <span>{formatMonth(period.start)}</span>
                    <span>Present</span>
                  </p>
                )}
              </div>
              <div className={styles.entry}>
                <h3>{period.kind === "work" ? period.place : period.title}</h3>
                <p>{period.kind === "work" ? period.title : period.place}, {period.city}</p>
                <p className="note">{formatPeriod(period)}</p>
                {period.note && <p className="prose">{period.note}</p>}
              </div>
            </li>
          ))}
        </ol>
      </Scale>
    </section>
  );
}
