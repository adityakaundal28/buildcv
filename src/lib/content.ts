import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";
import { z } from "zod";

/**
 * Markdown content (advice articles and static pages) read from /content.
 * Files are written by us and shipped with the app, so the rendered HTML is trusted.
 * Everything is read once at module load; pages using it stay fully static.
 */

const CONTENT_DIR = path.join(process.cwd(), "content");

const articleMeta = z.object({
  title: z.string(),
  description: z.string(),
  published: z.string(),
  updated: z.string().optional(),
});

const pageMeta = z.object({
  title: z.string(),
  description: z.string(),
  updated: z.string().optional(),
});

export interface Article extends z.infer<typeof articleMeta> {
  slug: string;
  html: string;
  minutes: number;
}

export interface StaticPage extends z.infer<typeof pageMeta> {
  slug: string;
  html: string;
}

function readDir<T>(dir: string, schema: z.ZodType<T>): (T & { slug: string; html: string; words: number })[] {
  const full = path.join(CONTENT_DIR, dir);
  return readdirSync(full)
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const { data, content } = matter(readFileSync(path.join(full, file), "utf8"));
      return {
        ...schema.parse(data),
        slug: file.replace(/\.md$/, ""),
        html: marked.parse(content, { async: false }),
        words: content.split(/\s+/).length,
      };
    });
}

export const articles: Article[] = readDir("advice", articleMeta)
  .map(({ words, ...article }) => ({ ...article, minutes: Math.max(1, Math.round(words / 220)) }))
  .sort((a, b) => b.published.localeCompare(a.published));

const pages: StaticPage[] = readDir("pages", pageMeta);

export function getArticle(slug: string): Article | undefined {
  return articles.find((article) => article.slug === slug);
}

export function getPage(slug: string): StaticPage {
  const page = pages.find((item) => item.slug === slug);
  if (!page) throw new Error(`Missing content/pages/${slug}.md`);
  return page;
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
