"use client";

import { useRef, useState, type CSSProperties } from "react";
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
  const [copied, setCopied] = useState(false);
  useScene(ref, focusLines);
  const [user, domain] = site.email.split("@");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      disturb(9);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Clipboard access can be refused. The address is a mail link right above.
    }
  };

  return (
    <section ref={ref} id="contact" data-late className={`grid ${styles.contact}`} data-chapter="08" data-detail="Contact" data-theme="lime">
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
            <span aria-live="polite">{copied ? "Address copied" : "Copy email address"}</span>
          </button>
        </Magnetic>
        <ul>
          <li><a href={site.resume} download>Résumé (PDF)</a></li>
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
