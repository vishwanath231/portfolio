import { site } from "@/content/portfolio";
import { Portrait } from "./Portrait";
import { Rise } from "./Rise";
import styles from "./About.module.css";

export function About() {
  return (
    <section id="about" data-late className={`grid ${styles.about}`} data-chapter="05" data-detail="About">
      <h2 className="sr-only">About</h2>
      <Portrait />
      <div className={styles.copy}>
        <Rise className={styles.statement} lines={site.statement} />
        {site.bio.map((paragraph) => (
          <p key={paragraph} className="prose">{paragraph}</p>
        ))}
      </div>
    </section>
  );
}
