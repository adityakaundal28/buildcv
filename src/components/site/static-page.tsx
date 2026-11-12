import type { Metadata } from "next";
import { formatDate, getPage } from "@/lib/content";

export function staticPageMetadata(slug: string): Metadata {
  const page = getPage(slug);
  return { title: page.title, description: page.description, alternates: { canonical: `/${slug}` } };
}

/** A markdown page from content/pages. The HTML comes from our own files, not from users. */
export function StaticPage({ slug }: { slug: string }) {
  const page = getPage(slug);
  return (
    <article className="mx-auto max-w-3xl px-5 py-14">
      <h1 className="text-5xl font-extrabold">{page.title}</h1>
      {page.updated && <p className="mt-3 text-ink-soft">Last updated {formatDate(page.updated)}</p>}
      <div className="prose mt-8" dangerouslySetInnerHTML={{ __html: page.html }} />
    </article>
  );
}
