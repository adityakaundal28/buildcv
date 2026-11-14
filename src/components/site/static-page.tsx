import type { Metadata } from "next";
import { JsonLd } from "@/components/site/json-ld";
import { formatDate, getPage } from "@/lib/content";
import { site } from "@/lib/site";

export function staticPageMetadata(slug: string): Metadata {
  const page = getPage(slug);
  return { title: page.title, description: page.description, alternates: { canonical: `/${slug}` } };
}

/** A markdown page from content/pages. The HTML comes from our own files, not from users. */
export function StaticPage({ slug }: { slug: string }) {
  const page = getPage(slug);
  const type = slug === "about" ? "AboutPage" : "WebPage";
  return (
    <article className="mx-auto max-w-3xl px-5 py-8 sm:py-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": type,
          name: page.title,
          description: page.description,
          url: `${site.url}/${slug}`,
          ...(page.updated ? { dateModified: page.updated } : {}),
          isPartOf: { "@type": "WebSite", name: site.name, url: site.url },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: site.url },
            { "@type": "ListItem", position: 2, name: page.title, item: `${site.url}/${slug}` },
          ],
        }}
      />
      <h1 className="text-[clamp(1.75rem,7vw,3rem)] font-extrabold break-words">{page.title}</h1>
      {page.updated && <p className="mt-3 text-ink-soft">Last updated {formatDate(page.updated)}</p>}
      <div className="prose mt-8" dangerouslySetInnerHTML={{ __html: page.html }} />
    </article>
  );
}
