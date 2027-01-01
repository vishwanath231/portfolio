import { projects } from "@/content/portfolio";
import { shareImage, shareSize } from "@/lib/share-image";

export const size = shareSize;
export const contentType = "image/png";
export const alt = "Project case study";
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug)!;
  return shareImage(project.title, project.discipline);
}
