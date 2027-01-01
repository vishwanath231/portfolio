import type { Metadata } from "next";
import Link from "next/link";
import { projects } from "@/content/portfolio";
import styles from "./not-found.module.css";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className={`grid ${styles.missing}`} data-chapter="404" data-detail="Nothing here">
      <h1 className={styles.code}>404</h1>
      <div className={styles.copy}>
        <p>There is no page at this address. The work is all still here:</p>
        <ul>
          {projects.map((project) => (
            <li key={project.slug}>
              <Link href={`/work/${project.slug}`}>{project.short}</Link>
            </li>
          ))}
          <li><Link href="/">Homepage</Link></li>
        </ul>
      </div>
    </section>
  );
}
