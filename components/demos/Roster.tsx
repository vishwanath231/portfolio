"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { clashes, CREW, DAYS, draft, SLOTS, solve } from "@/lib/roster";
import { useOnScreen, useReducedMotion } from "@/lib/motion";
import styles from "./Roster.module.css";

/** A week with double bookings in it, and a scheduler that sorts them out. */
export function Roster() {
  const ref = useRef<HTMLDivElement>(null);
  const onScreen = useOnScreen(ref);
  const reduced = useReducedMotion();
  const [seed, setSeed] = useState(11);
  const [solved, setSolved] = useState(false);
  const [touched, setTouched] = useState(false);
  const [person, setPerson] = useState<number | null>(null);

  const shifts = useMemo(() => (solved ? solve(draft(seed)) : draft(seed)), [seed, solved]);
  const bad = useMemo(() => clashes(shifts), [shifts]);
  const load = useMemo(() => {
    const counts = new Array<number>(CREW).fill(0);
    shifts.forEach((s) => counts[s.crew]++);
    return counts;
  }, [shifts]);

  useEffect(() => {
    if (!onScreen || reduced || touched) return;
    const timer = window.setTimeout(() => setSolved(true), 1600);
    return () => window.clearTimeout(timer);
  }, [onScreen, reduced, touched]);

  const act = () => {
    setTouched(true);
    if (solved) {
      setSeed((s) => s * 7 + 3);
      setSolved(false);
    } else setSolved(true);
  };

  return (
    <div
      ref={ref}
      className={styles.roster}
      data-solved={solved || undefined}
      onFocus={(event) => event.target.matches(":focus-visible") && setTouched(true)}
    >
      <div className={styles.top}>
        <p className={styles.count} aria-live={touched ? "polite" : "off"}>
          <b>{bad.size}</b> double bookings
        </p>
        <button type="button" onClick={act} className={styles.run}>
          {solved ? "Shuffle the week" : "Run Magic Rostering"}
        </button>
      </div>

      <div className={styles.days} aria-hidden="true">
        {DAYS.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>

      <div className={styles.board}>
        <ul className={styles.crew}>
          {load.map((count, crew) => (
            <li key={crew} onPointerEnter={() => setPerson(crew)} onPointerLeave={() => setPerson(null)}>
              <span>Crew {crew + 1}</span>
              <span className={styles.load}>
                {count} <span className="sr-only">shifts</span>
              </span>
            </li>
          ))}
        </ul>
        <div className={styles.shifts} aria-hidden="true">
          {shifts.map((shift) => (
            <i
              key={shift.id}
              data-clash={bad.has(shift.id) || undefined}
              data-dim={(person !== null && person !== shift.crew) || undefined}
              style={
                {
                  "--x": shift.day * SLOTS + shift.slot,
                  "--y": shift.crew,
                  "--d": `${(shift.id % 12) * 45}ms`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}
