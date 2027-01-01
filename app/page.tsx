import type { Metadata } from "next";
import { About } from "@/components/About";
import { Capabilities } from "@/components/Capabilities";
import { Contact } from "@/components/Contact";
import { Experience } from "@/components/Experience";
import { Hero } from "@/components/Hero";
import { ProjectEntry } from "@/components/ProjectEntry";
import { fullName, projects, site } from "@/content/portfolio";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: fullName,
  jobTitle: site.role,
  worksFor: { "@type": "Organization", name: "GWC DATA.AI" },
  email: `mailto:${site.email}`,
  sameAs: site.socials.map((s) => s.href),
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <Hero />
      <section id="work" aria-labelledby="work-heading">
        <h2 id="work-heading" className="sr-only">Selected work</h2>
        {projects.map((project, index) => (
          <ProjectEntry key={project.slug} project={project} index={index} />
        ))}
      </section>
      <About />
      <Capabilities />
      <Experience />
      <Contact />
    </>
  );
}
