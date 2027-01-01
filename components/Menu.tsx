"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { sections, site } from "@/content/portfolio";
import { disturb } from "@/lib/signal";
import { JumpLink } from "./JumpLink";
import styles from "./Menu.module.css";

/**
 * Every section, on phones. A modal <dialog>, so the browser keeps focus inside,
 * closes it on Escape and returns focus to the button. Without JavaScript the
 * header shows its ordinary links instead (Header.module.css).
 */
export function Menu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  // Turned to a wider layout, the button is gone and nothing could close it.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 768px)");
    const close = () => wide.matches && dialog.current!.close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  const show = () => {
    dialog.current!.showModal();
    setOpen(true);
    disturb(8);
  };

  return (
    <>
      <button type="button" className={styles.toggle} onClick={show} aria-haspopup="dialog" aria-expanded={open} aria-controls="menu">
        Menu
        <i aria-hidden="true" />
      </button>
      <dialog ref={dialog} id="menu" aria-label="Menu" className={styles.menu} onClose={() => setOpen(false)}>
        <div className={styles.top}>
          <button type="button" className={styles.toggle} onClick={() => dialog.current!.close()} data-close>
            Close
            <i aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Sections">
          <ul className={styles.sections}>
            {sections.map(({ id, label }, i) => (
              <li key={id} style={{ "--i": i } as CSSProperties}>
                {/* Closed first: the page behind an open dialog cannot take focus. */}
                <JumpLink href={`/#${id}`} onNavigate={() => dialog.current!.close()}>
                  <span>{label}</span>
                </JumpLink>
              </li>
            ))}
          </ul>
        </nav>
        <ul className={styles.extra}>
          <li><a href={site.resume} download>Download resume (PDF)</a></li>
          <li><a href={`mailto:${site.email}`}>Email</a></li>
          {site.socials.map((social) => (
            <li key={social.href}>
              <a href={social.href} target="_blank" rel="noreferrer">{social.label}</a>
            </li>
          ))}
        </ul>
      </dialog>
    </>
  );
}
