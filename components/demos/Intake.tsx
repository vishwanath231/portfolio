"use client";

import { useEffect, useRef, useState } from "react";
import { useOnScreen, useReducedMotion } from "@/lib/motion";
import styles from "./Intake.module.css";

const STAGES = ["Outlook", "Attachment", "Claude AI", "Validation", "NetSuite"];
const HOLD = [1500, 1700, 2600, 3200, 3600];

/** The scan reads "1O" with a letter O. That is the field a person has to fix. */
const FIELDS = [
  { label: "PO number", key: "poNumber", value: "SAMPLE-01" },
  { label: "Buyer", key: "buyer", value: "Example Co." },
  { label: "Item", key: "item", value: "Sample item" },
  { label: "Quantity", key: "quantity", value: "1O", fixed: "10" },
  { label: "Ship to", key: "shipTo", value: "Warehouse A" },
];

// One mark per email in a day's 800, as a single path.
const COLS = 20;
const MARKS = Array.from({ length: 800 }, (_, i) => `M${(i % COLS) * 10 + 1} ${Math.floor(i / COLS) * 10 + 5}h7`).join("");

/** One purchase order, from inbox to sales order. Plays by itself until someone takes over. */
export function Intake() {
  const ref = useRef<HTMLDivElement>(null);
  const onScreen = useOnScreen(ref);
  const reduced = useReducedMotion();
  const [stage, setStage] = useState(3);
  const [fixed, setFixed] = useState(false);
  const [manual, setManual] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (!onScreen || reduced || manual) return;
    if (!started.current) {
      started.current = true;
      const first = window.setTimeout(() => setStage(0), 0);
      return () => window.clearTimeout(first);
    }
  }, [onScreen, reduced, manual]);

  useEffect(() => {
    if (!onScreen || reduced || manual) return;
    const timers = [
      window.setTimeout(() => {
        setStage((s) => (s + 1) % STAGES.length);
        if (stage === STAGES.length - 1) setFixed(false);
      }, HOLD[stage]),
    ];
    if (stage === 3) timers.push(window.setTimeout(() => setFixed(true), 1900));
    return () => timers.forEach(window.clearTimeout);
  }, [stage, onScreen, reduced, manual]);

  const go = (next: number) => {
    setManual(true);
    setStage(next);
    setFixed(next === 4);
  };
  const correct = () => {
    setManual(true);
    setFixed(true);
  };

  return (
    <div ref={ref} className={styles.intake} data-stage={stage} data-cursor={stage === 3 && !fixed ? "Fix the quantity" : undefined}>
      <svg className={styles.marks} viewBox="0 0 200 400" preserveAspectRatio="none" aria-hidden="true">
        <path d={MARKS} />
        <path d={MARKS} className={styles.read} />
      </svg>
      <p className={styles.marksNote}>800 marks, one per email in a day</p>

      <div className={styles.sheet}>
        <p className={styles.mail}>
          <span>New purchase order</span>
          <span className={styles.clip}>purchase-order.pdf</span>
        </p>
        <div className={styles.page}>
          <p className={styles.heading}>Purchase order</p>
          <dl>
            {FIELDS.map((field, i) => (
              <div key={field.key} style={{ "--i": i } as React.CSSProperties}>
                <dt>{field.label}</dt>
                <dd>
                  <mark>{field.value}</mark>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className={styles.data}>
        <p className={styles.status} aria-live={manual ? "polite" : "off"}>
          {stage < 2 && "Waiting for a document"}
          {stage === 2 && "Claude is reading the document"}
          {stage === 3 && (fixed ? "Corrected. Ready to approve" : "One value needs a person")}
          {stage === 4 && "Sales order sent to NetSuite"}
        </p>
        <ul>
          {FIELDS.map((field, i) => (
            <li key={field.key} style={{ "--i": i } as React.CSSProperties}>
              <span>{field.key}</span>
              {field.fixed && stage === 3 && !fixed ? (
                <button type="button" onClick={correct} className={styles.flag} aria-label={`Quantity was read as ${field.value}. Change to ${field.fixed}`}>
                  {field.value}
                  <span>{`Change to ${field.fixed}`}</span>
                </button>
              ) : (
                <b>{field.fixed && (fixed || stage === 4) ? field.fixed : field.value}</b>
              )}
            </li>
          ))}
        </ul>
        <button type="button" className={styles.approve} onClick={() => go(4)} disabled={stage !== 3 || !fixed}>
          Approve order
        </button>
      </div>

      <div className={styles.rail} role="group" aria-label="Pipeline stage">
        {STAGES.map((name, i) => (
          <button key={name} type="button" aria-pressed={stage === i} data-done={i <= stage || undefined} onClick={() => go(i)}>
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
