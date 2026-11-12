import type { Metadata } from "next";
import Link from "next/link";
import { articles, formatDate } from "@/lib/content";

export const metadata: Metadata = {
  title: "CV advice",
  description: "Plain, practical guides to writing a CV: what to include, how to write a profile, how far back to go and how to get past applicant tracking systems.",
  alternates: { canonical: "/advice" },
};

export default function AdvicePage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-14">
      <h1 className="text-5xl font-extrabold">CV advice</h1>
      <p className="mt-4 text-lg text-ink-soft">Short guides that answer one question each.</p>
      <ul className="mt-10 border-t-2 border-ink">
        {articles.map((article) => (
          <li key={article.slug} className="border-b border-line py-6">
            <Link href={`/advice/${article.slug}`} className="group block">
              <h2 className="text-2xl font-bold group-hover:underline">{article.title}</h2>
              <p className="mt-2 text-ink-soft">{article.description}</p>
              <p className="mt-2 text-sm text-ink-soft">
                {formatDate(article.published)}, {article.minutes} minute read
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
