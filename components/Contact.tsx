"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { site } from "@/content/portfolio";
import { disturb, signal, wakeSignal } from "@/lib/signal";
import { ScrollTrigger, useScene } from "@/lib/motion";
import { lineUnits } from "@/lib/type";
import { Magnetic } from "./Magnetic";
import { Rise } from "./Rise";
import styles from "./Contact.module.css";

/** Bends the whole grid until every line passes through the @ of the address. */
function focusLines(root: HTMLElement) {
  const at = root.querySelector("[data-focus]")!;
  const trigger = ScrollTrigger.create({
    trigger: root,
    start: "top 65%",
    end: "bottom bottom",
    onUpdate(self) {
      const box = at.getBoundingClientRect();
      signal.focus = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
      signal.gather = self.progress;
      wakeSignal();
    },
    onLeave: () => disturb(6),
  });
  return () => {
    trigger.kill();
    signal.gather = 0;
    wakeSignal();
  };
}

export function Contact() {
  const ref = useRef<HTMLElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState<"yes" | "no" | null>(null);
  useScene(ref, focusLines);
  const [user, domain] = site.email.split("@");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied("yes");
      disturb(9);
      window.setTimeout(() => setCopied((state) => (state === "yes" ? null : state)), 2400);
    } catch {
      // Browsers can refuse. Then the address is put in a field, selected, to copy by hand.
      setCopied("no");
    }
  };

  useEffect(() => {
    if (copied !== "no") return;
    field.current!.focus();
    field.current!.select();
  }, [copied]);

  return (
    <section ref={ref} id="contact" tabIndex={-1} data-late className={`grid ${styles.contact}`} data-chapter="Contact" data-theme="lime">
      <Rise as="h2" className={styles.closing} lines={site.closing} />
      <p className={styles.email} style={{ "--n": lineUnits(site.email) } as CSSProperties}>
        <a href={`mailto:${site.email}`}>
          {user}
          <span data-focus>@</span>
          {domain}
        </a>
      </p>
      <div className={styles.actions}>
        <Magnetic>
          <button type="button" onClick={copy} className={styles.copy}>
            {copied === "yes" ? "Address copied" : "Copy email address"}
          </button>
        </Magnetic>
        <p className="sr-only" role="status">{copied === "yes" ? "Address copied" : ""}</p>
        {copied === "no" && (
          <div className={styles.manual}>
            <p id="copy-by-hand" role="alert">Your browser didn’t allow copying. The address is selected here, ready to copy by hand.</p>
            <input ref={field} aria-label="Email address" aria-describedby="copy-by-hand" value={site.email} readOnly onFocus={(e) => e.currentTarget.select()} />
          </div>
        )}
        <ul>
          <li><a href={`tel:${site.phone.replaceAll(" ", "")}`}>{site.phone}</a></li>
          <li><a href={site.resume} download>Resume (PDF)</a></li>
          {site.socials.map((social) => (
            <li key={social.href}>
              <a href={social.href} target="_blank" rel="noreferrer">{social.label}</a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
