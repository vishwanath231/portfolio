import { plateNumber, type Project } from "@/content/portfolio";
import { DemoNote } from "./DemoNote";
import { Demo } from "./demos";
import { Magnetic } from "./Magnetic";
import { Metric } from "./Metric";
import { Plate } from "./Plate";
import { ProjectLink } from "./Transition";
import styles from "./ProjectEntry.module.css";

/** One project on the homepage. Each reveal has its own composition in the CSS. */
export function ProjectEntry({ project, index }: { project: Project; index: number }) {
  const number = plateNumber(index);
  const href = `/work/${project.slug}`;

  return (
    <article
      id={project.slug}
      tabIndex={-1}
      className={`grid ${styles.entry} ${styles[project.reveal] ?? ""}`}
      data-project
      data-late
      data-chapter={number}
      data-detail={project.short}
    >
      <div className={styles.plate}>
        <Plate reveal={project.reveal} number={number}>
          <Demo name={project.demo} />
        </Plate>
        <DemoNote project={project} className={styles.demoNote} />
      </div>

      <div className={styles.heading}>
        <h3 className="title">
          <ProjectLink href={href}>{project.title}</ProjectLink>
        </h3>
      </div>

      <div className={styles.facts}>
        <p className="note">{project.discipline}</p>
        <p className="prose">{project.summary}</p>
        <Magnetic>
          <ProjectLink href={href} className={styles.open} aria-label={`Read the ${project.short} case study`}>
            Read the case study
          </ProjectLink>
        </Magnetic>
      </div>

      <ul className={styles.metrics}>
        {project.metrics.map((metric) => (
          <li key={metric.label}><Metric metric={metric} /></li>
        ))}
      </ul>
    </article>
  );
}
