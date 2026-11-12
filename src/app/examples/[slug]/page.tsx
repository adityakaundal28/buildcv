import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/site/json-ld";
import { CvSheet } from "@/components/templates/cv-sheet";
import { ButtonLink } from "@/components/ui/button";
import { examples, getExample } from "@/content/examples";
import { site } from "@/lib/site";

export function generateStaticParams() {
  return examples.map((example) => ({ slug: example.slug }));
}

export async function generateMetadata({ params }: PageProps<"/examples/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const example = getExample(slug);
  if (!example) return {};
  const title = `${example.role} CV example`;
  return {
    title,
    description: example.intro,
    alternates: { canonical: `/examples/${example.slug}` },
    openGraph: { type: "article", title, description: example.intro },
  };
}

export default async function ExamplePage({ params }: PageProps<"/examples/[slug]">) {
  const { slug } = await params;
  const example = getExample(slug);
  if (!example) notFound();

  const others = examples.filter((item) => item.slug !== example.slug).slice(0, 6);
  const useHref = `/builder?example=${example.slug}`;

  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "CV examples", item: `${site.url}/examples` },
            { "@type": "ListItem", position: 2, name: `${example.role} CV`, item: `${site.url}/examples/${example.slug}` },
          ],
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: `${example.role} CV example`,
          description: example.intro,
          author: { "@type": "Organization", name: site.name, url: site.url },
          mainEntityOfPage: `${site.url}/examples/${example.slug}`,
        }}
      />
      <p className="text-[0.95rem]">
        <Link href="/examples" className="font-semibold underline underline-offset-4">
          CV examples
        </Link>
      </p>
      <div className="mt-4 grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div>
          <h1 className="text-[clamp(2.2rem,5vw,3.5rem)] font-extrabold">{example.role} CV example</h1>
          <p className="mt-5 text-lg text-ink-soft">{example.intro}</p>
          <ButtonLink href={useHref} size="lg" className="mt-7">
            Use this example
          </ButtonLink>
          <p className="mt-3 text-sm text-ink-soft">
            Opens in the builder with this CV loaded. {example.cv.basics.fullName} is not a real person.
          </p>

          <h2 className="mt-12 text-2xl font-bold">What makes a {example.role.toLowerCase()} CV work</h2>
          <ul className="mt-4 space-y-3">
            {example.tips.map((tip) => (
              <li key={tip} className="border-l-4 border-marker-deep pl-4">
                {tip}
              </li>
            ))}
          </ul>

          <h2 className="mt-12 text-2xl font-bold">The profile, to adapt</h2>
          <blockquote className="mt-4 rounded-lg bg-paper p-5">{example.cv.summary}</blockquote>

          <h2 className="mt-12 text-2xl font-bold">Skills on this CV</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {example.cv.skills.map((skill) => (
              <li key={skill} className="rounded-full border border-ink-soft bg-paper px-3 py-1 text-[0.95rem]">
                {skill}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <CvSheet
            cv={example.cv}
            settings={{ templateId: example.templateId }}
            flow
            className="rounded-[3px] shadow-sheet"
          />
        </div>
      </div>

      <section aria-labelledby="more" className="mt-20 border-t border-line pt-10">
        <h2 id="more" className="text-2xl font-bold">
          More examples
        </h2>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          {others.map((item) => (
            <li key={item.slug}>
              <Link href={`/examples/${item.slug}`} className="font-semibold underline underline-offset-4">
                {item.role} CV
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
