import type { MetadataRoute } from "next";
import { examples } from "@/content/examples";
import { articles, getPage } from "@/lib/content";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const fixed = [
    { path: "", priority: 1 },
    { path: "/builder", priority: 0.9 },
    { path: "/fix", priority: 0.9 },
    { path: "/templates", priority: 0.8 },
    { path: "/examples", priority: 0.8 },
    { path: "/how-to-use", priority: 0.7 },
    { path: "/advice", priority: 0.7 },
    { path: "/cover-letter", priority: 0.4 },
    { path: "/about", priority: 0.4 },
    { path: "/contact", priority: 0.3 },
    { path: "/privacy", priority: 0.2 },
    { path: "/terms", priority: 0.2 },
    { path: "/cookies", priority: 0.2 },
  ];
  return [
    ...fixed.map(({ path, priority }) => {
      let lastModified: string | undefined;
      try {
        lastModified = getPage(path.slice(1)).updated ?? undefined;
      } catch {
        // not a markdown page
      }
      return { url: `${site.url}${path}`, priority, ...(lastModified ? { lastModified } : {}) };
    }),
    ...examples.map((example) => ({ url: `${site.url}/examples/${example.slug}`, priority: 0.7 })),
    ...articles.map((article) => ({
      url: `${site.url}/advice/${article.slug}`,
      lastModified: article.updated ?? article.published,
      priority: 0.6,
    })),
  ];
}
