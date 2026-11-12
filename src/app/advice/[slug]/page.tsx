import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/site/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { articles, formatDate, getArticle } from "@/lib/content";
import { site } from "@/lib/site";

export function generateStaticParams() {
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: PageProps<"/advice/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};
  return {
    title: article.title,
    description: article.description,
    alternates: { canonical: `/advice/${article.slug}` },
    openGraph: { type: "article", title: article.title, description: article.description, publishedTime: article.published },
  };
}

export default async function ArticlePage({ params }: PageProps<"/advice/[slug]">) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  return (
    <article className="mx-auto max-w-3xl px-5 py-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: article.title,
          description: article.description,
          datePublished: article.published,
          dateModified: article.updated ?? article.published,
          author: { "@type": "Organization", name: site.name, url: site.url },
          publisher: { "@type": "Organization", name: site.name, url: site.url },
          mainEntityOfPage: `${site.url}/advice/${article.slug}`,
        }}
      />
      <p className="text-[0.95rem]">
        <Link href="/advice" className="font-semibold underline underline-offset-4">
          CV advice
        </Link>
      </p>
      <h1 className="mt-4 text-[clamp(2.2rem,5vw,3.25rem)] font-extrabold">{article.title}</h1>
      <p className="mt-4 text-ink-soft">
        {formatDate(article.published)}, {article.minutes} minute read
      </p>
      <div className="prose mt-8" dangerouslySetInnerHTML={{ __html: article.html }} />
      <aside className="light-scope mt-14 rounded-xl bg-marker p-6 sm:p-8">
        <h2 className="text-2xl font-bold">Put it into practice</h2>
        <p className="mt-2 max-w-xl">Build a CV with these rules already applied, or upload yours to see how it scores.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <ButtonLink href="/builder" variant="secondary">
            Build my CV
          </ButtonLink>
          <ButtonLink href="/fix" variant="secondary">
            Fix my CV
          </ButtonLink>
        </div>
      </aside>
    </article>
  );
}
