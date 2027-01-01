import type { Project } from "@/content/portfolio";
import styles from "./DemoNote.module.css";

/** Under a demonstration: what to do with it, and what it is not. */
export function DemoNote({ project, className = "" }: { project: Project; className?: string }) {
  return (
    <div className={`note ${styles.note} ${className}`}>
      <p className={styles.tryIt}>
        <b>Try it.</b> <span data-mouse>{project.tryIt.mouse}</span>
        <span data-touch>{project.tryIt.touch}</span>
      </p>
      <p>{project.disclaimer}</p>
    </div>
  );
}
