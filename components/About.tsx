import { site } from "@/content/portfolio";
import { Portrait } from "./Portrait";
import { Rise } from "./Rise";
import styles from "./About.module.css";

export function About() {
  return (
    <section id="about" tabIndex={-1} data-late className={`grid ${styles.about}`} data-chapter="About">
      <h2 className="sr-only">About</h2>
      <Portrait />
      <div className={styles.copy}>
        <Rise className={styles.statement} lines={site.statement} />
        {site.bio.map((paragraph) => (
          <p key={paragraph} className="prose">{paragraph}</p>
        ))}
        <dl className={`note ${styles.facts}`}>
          <div><dt>Based in</dt><dd>{site.location.city}, {site.location.country}</dd></div>
          <div><dt>Experience</dt><dd>{site.experience}</dd></div>
          <div><dt>Now at</dt><dd>{site.employer}</dd></div>
        </dl>
      </div>
    </section>
  );
}
