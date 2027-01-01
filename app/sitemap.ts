import type { MetadataRoute } from "next";
import { projects, site } from "@/content/portfolio";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site.url }, ...projects.map(({ slug }) => ({ url: `${site.url}/work/${slug}` }))];
}
