import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Demo } from "@/components/demos";
import { Flow } from "@/components/Flow";
import { Metric } from "@/components/Metric";
import { Plate } from "@/components/Plate";
import { Rise } from "@/components/Rise";
import { ProjectLink } from "@/components/Transition";
import { fullName, plateNumber, projects } from "@/content/portfolio";
import { shareImage } from "@/lib/share";
import styles from "./page.module.css";

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/work/${slug}` },
    openGraph: {
      type: "website",
      siteName: fullName,
      title: project.title,
      description: project.summary,
      images: shareImage(slug, `${project.title}, ${project.discipline}`),
    },
  };
}

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  const chapter = (detail: string) => ({ "data-chapter": plateNumber(index), "data-detail": `${project.short}, ${detail}` });

  return (
    <article>
      <header {...chapter("introduction")}>
        <div className={styles.hero} data-landing>
          <Demo name={project.demo} />
        </div>
        <p className={`note ${styles.disclaimer}`}>{project.disclaimer}</p>
        <div className={`grid ${styles.opening}`}>
          <h1 className="title" data-arrive>{project.title}</h1>
          <div className={styles.summary} data-arrive>
            <p className="note">{project.discipline}</p>
            <p className="prose">{project.summary}</p>
          </div>
        </div>
      </header>

      <section data-late className={`grid ${styles.problem}`} {...chapter("problem")}>
        <h2 className="note">The problem</h2>
        <p>{project.problem}</p>
      </section>

      <section data-late className={`grid ${styles.contribution}`} {...chapter("contribution")} data-theme="paper">
        <Rise as="h2" lines={["What", "I did"]} />
        <ol>
          {project.contribution.map((item) => (
            <li key={item} className="prose">{item}</li>
          ))}
        </ol>
      </section>

      <section data-late className={`grid ${styles.system}`} {...chapter("how it works")}>
        <Rise as="h2" lines={["How it works"]} />
        <p className="prose">{project.approach}</p>
        <Flow steps={project.flow} />
        <p className={`note ${styles.simplified}`}>Conceptual workflow, simplified from the real system.</p>
      </section>

      <section data-late className={`grid ${styles.results}`} {...chapter("results")}>
        <h2 className="sr-only">Results</h2>
        <ul>
          {project.metrics.map((metric) => (
            <li key={metric.label}><Metric metric={metric} large /></li>
          ))}
        </ul>
      </section>

      <section data-late className={`grid ${styles.stack}`} {...chapter("stack")}>
        <h2 className="note">Built with</h2>
        <ul>
          {project.stack.map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
        </ul>
      </section>

      <aside data-late className={styles.next} aria-label="Next project" data-project data-chapter="Next" data-detail={next.short}>
        <div className={`grid ${styles.nextCopy}`}>
          <p className="note">Next project</p>
          <h2 className="title">
            <ProjectLink href={`/work/${next.slug}`}>{next.title}</ProjectLink>
          </h2>
        </div>
        <div className={styles.nextPlate}>
          <Plate reveal="slit">
            <Demo name={next.demo} />
          </Plate>
          <p className={`note ${styles.nextNote}`}>{next.disclaimer}</p>
        </div>
      </aside>
    </article>
  );
}
