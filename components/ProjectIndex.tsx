import { plateNumber, projects } from "@/content/portfolio";
import { JumpLink } from "./JumpLink";
import { Rise } from "./Rise";
import styles from "./ProjectIndex.module.css";

/** Opens the work: what there is, and a way straight to any of it. */
export function ProjectIndex() {
  return (
    <div className={`grid ${styles.index}`} data-late data-chapter="Work" data-detail="Four projects">
      <Rise as="h2" id="work-heading" className={styles.heading} lines={["Selected work"]} />
      <nav aria-label="Projects" className={styles.projects}>
        <ol>
          {projects.map((project, i) => (
            <li key={project.slug}>
              <JumpLink href={`/#${project.slug}`}>
                <b aria-hidden="true">{plateNumber(i)}</b>
                <span>{project.short}</span>
                <span className="note">{project.discipline}</span>
              </JumpLink>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
