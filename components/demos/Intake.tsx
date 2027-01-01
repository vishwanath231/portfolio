"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useOnScreen, useReducedMotion } from "@/lib/motion";
import styles from "./Intake.module.css";

const STAGES = ["Outlook", "Attachment", "Claude AI", "Validation", "NetSuite"];
const HOLD = [1500, 1700, 2600, 4400, 3600];
const VALIDATION = 3;

/** The scan reads "1O" with a letter O. That is the character a person has to fix. */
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

/** The quantity, one character at a time, with the second one marked. */
function Characters({ text, state }: { text: string; state: "wrong" | "right" }) {
  return (
    <span className={styles.characters} data-state={state} aria-hidden="true">
      <i>{text[0]}</i>
      <i key={text} data-marked>{text[1]}</i>
    </span>
  );
}

/** One purchase order, from inbox to sales order. Plays by itself until someone takes over. */
export function Intake() {
  const ref = useRef<HTMLDivElement>(null);
  const approve = useRef<HTMLButtonElement>(null);
  const onScreen = useOnScreen(ref);
  const reduced = useReducedMotion();
  const [stage, setStage] = useState(VALIDATION);
  const [fixed, setFixed] = useState(false);
  const [manual, setManual] = useState(false);
  const started = useRef(false);
  const handOver = useRef(false);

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
    if (stage === VALIDATION) timers.push(window.setTimeout(() => setFixed(true), 2500));
    return () => timers.forEach(window.clearTimeout);
  }, [stage, onScreen, reduced, manual]);

  // The button that fixes the value goes away, so focus moves on to the next step.
  useEffect(() => {
    if (!fixed || !handOver.current) return;
    handOver.current = false;
    approve.current!.focus({ preventScroll: true });
  }, [fixed]);

  const go = (next: number) => {
    setManual(true);
    setStage(next);
    setFixed(next > VALIDATION);
  };
  const correct = () => {
    handOver.current = true;
    setManual(true);
    setFixed(true);
  };

  const wrong = stage === VALIDATION && !fixed;
  const right = stage === VALIDATION && fixed;
  const messages: [title: string, detail: string] =
    stage < 2 ? ["Waiting for a document", ""]
    : stage === 2 ? ["Claude is reading the document", ""]
    : wrong ? ["Quantity needs a person", "“1O” is not a number: the second character is the letter O."]
    : right ? ["Corrected to 10", "The letter O is now a zero. All five values are valid."]
    : ["Sales order sent to NetSuite", ""];

  return (
    <div
      ref={ref}
      className={styles.intake}
      data-stage={stage}
      data-cursor={wrong ? "Fix the letter O" : undefined}
      // Arriving by keyboard takes over, or the demo would remove a button that has focus.
      onFocus={(event) => event.target.matches(":focus-visible") && setManual(true)}
    >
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
              <div key={field.key} style={{ "--i": i } as CSSProperties}>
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
        <div className={styles.status} aria-live={manual ? "polite" : "off"}>
          <p>{messages[0]}</p>
          <p className={styles.detail}>{messages[1]}</p>
        </div>
        <ul>
          {FIELDS.map((field, i) => (
            <li key={field.key} data-check={field.fixed && (wrong ? "wrong" : right ? "right" : undefined)} style={{ "--i": i } as CSSProperties}>
              <span>{field.key}</span>
              {field.fixed && wrong ? (
                <button type="button" onClick={correct} className={styles.flag} aria-label="Quantity was read as 1 and the letter O. Change the letter O to a zero">
                  <span className={styles.fix}>Change O to 0</span>
                  <Characters text={field.value} state="wrong" />
                </button>
              ) : field.fixed && right ? (
                <b className={styles.fixed}>
                  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 11l5 5L17 4" pathLength={1} /></svg>
                  <Characters text={field.fixed} state="right" />
                  <span className="sr-only">{field.fixed}, corrected</span>
                </b>
              ) : (
                <b>{field.fixed && stage > VALIDATION ? field.fixed : field.value}</b>
              )}
            </li>
          ))}
        </ul>
        {/* aria-disabled, not disabled: pressing it must not drop keyboard focus. */}
        <button ref={approve} type="button" className={styles.approve} onClick={() => right && go(4)} aria-disabled={!right}>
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
