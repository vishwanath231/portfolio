import type { Metadata } from "next";
import { About } from "@/components/About";
import { Capabilities } from "@/components/Capabilities";
import { Certifications } from "@/components/Certifications";
import { Contact } from "@/components/Contact";
import { Experience } from "@/components/Experience";
import { Hero } from "@/components/Hero";
import { ProjectEntry } from "@/components/ProjectEntry";
import { ProjectIndex } from "@/components/ProjectIndex";
import { capabilities, certifications, fullName, history, projects, site } from "@/content/portfolio";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: fullName,
  url: `${site.url}/`,
  image: `${site.url}${site.portrait.src}`,
  description: site.description,
  jobTitle: site.role,
  worksFor: { "@type": "Organization", name: site.employer },
  address: { "@type": "PostalAddress", addressLocality: site.location.city, addressCountry: site.location.countryCode },
  email: `mailto:${site.email}`,
  sameAs: site.socials.map((s) => s.href),
  alumniOf: history.filter((h) => h.kind === "study").map((h) => ({ "@type": "CollegeOrUniversity", name: h.place })),
  knowsAbout: [...site.focus, ...capabilities.flatMap((c) => c.items)],
  hasCredential: certifications.map(({ name, url }) => ({ "@type": "EducationalOccupationalCredential", name, url })),
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <Hero />
      <About />
      <section id="work" tabIndex={-1} aria-labelledby="work-heading">
        <ProjectIndex />
        {projects.map((project, index) => (
          <ProjectEntry key={project.slug} project={project} index={index} />
        ))}
      </section>
      <Capabilities />
      <Experience />
      <Certifications />
      <Contact />
    </>
  );
}
