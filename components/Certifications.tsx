import { certifications, site } from "@/content/portfolio";
import styles from "./Certifications.module.css";

/** Plain names until content/portfolio.ts has the issuers' links and badges. */
export function Certifications() {
  return (
    <section id="certifications" tabIndex={-1} data-late className={`grid ${styles.certifications}`} data-chapter="Certifications" data-theme="paper">
      <h2 className="note">Professional certifications</h2>
      <ul>
        {certifications.map(({ name, url, badge }) => (
          <li key={name}>
            {/* eslint-disable-next-line @next/next/no-img-element -- the export has no image server */}
            {badge && <img src={badge} alt="" width={96} height={96} loading="lazy" decoding="async" />}
            <span>{name}</span>
            {url && (
              <a href={url} target="_blank" rel="noreferrer" aria-label={`Verify ${name}`}>
                Verify
              </a>
            )}
          </li>
        ))}
      </ul>
      <a href={site.resume} download className={styles.resume}>
        Download resume (PDF)
      </a>
    </section>
  );
}
