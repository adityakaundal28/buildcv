import type { Metadata } from "next";
import Link from "next/link";
import { HeroMarkup } from "@/components/home/hero-markup";
import { SeoContent } from "@/components/home/seo-content";
import { RaiseTicket } from "@/components/home/raise-ticket";
import { StreakReward } from "@/components/home/streak-reward";
import { JsonLd } from "@/components/site/json-ld";
import { CvSheet } from "@/components/templates/cv-sheet";
import { templates } from "@/components/templates/registry";
import { ButtonLink } from "@/components/ui/button";
import { faq } from "@/content/faq";
import { sampleCv } from "@/lib/cv/sample";
import { site } from "@/lib/site";

const buildSteps = [
  "Pick a template. You can switch at any point without losing anything.",
  "Fill in your details, with suggested wording for your kind of job.",
  "Check your score, then download as PDF, Word or plain text.",
];

const fixSteps = [
  "Upload your current CV as a PDF or Word file.",
  "See its score out of 100 and the reasons behind it.",
  "Accept or reject each suggested rewrite, then download.",
];

const benefits = [
  {
    title: "Free, including the download",
    body: "No paywall when you click download and no watermark on the file.",
  },
  {
    title: "No account needed",
    body: "Build and download as a guest. Sign up only if you want to save CVs and edit them later.",
  },
  {
    title: "Readable by application systems",
    body: "Real text, standard headings and a simple reading order in every template.",
  },
  {
    title: "Your facts stay your facts",
    body: "The rewrite improves wording. It never adds an employer, a date or a number you did not give.",
  },
  {
    title: "A score you can check",
    body: "Every point comes from a checklist you can read, with a plain reason next to it.",
  },
  {
    title: "Private by default",
    body: "A CV you build stays in your own browser. A CV you upload as a guest is read and then discarded.",
  },
];

export const metadata: Metadata = {
  title: { absolute: "Online CV Builder: Free AI CV Generator & Resume Editor" },
  description: site.description,
  alternates: { canonical: "/" },
};

function Steps({ items }: { items: string[] }) {
  return (
    <ol className="mt-5 space-y-4">
      {items.map((item, index) => (
        <li key={item} className="flex gap-4">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ink font-display font-bold"
          >
            {index + 1}
          </span>
          <span className="pt-0.5">{item}</span>
        </li>
      ))}
    </ol>
  );
}

export default function HomePage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: site.name,
          url: site.url,
          description: site.description,
          logo: `${site.url}/web-app-manifest-512x512.png`,
          founder: { "@type": "Person", name: "Aditya Kaundal" },
          address: { "@type": "PostalAddress", addressLocality: "Chandigarh", addressCountry: "IN" },
          contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: site.contactEmail, url: `${site.url}/contact` },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: site.name,
          alternateName: "Online CV Builder",
          url: site.url,
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Build CV: Online CV Builder",
          url: site.url,
          description: site.description,
          applicationCategory: "BusinessApplication",
          operatingSystem: "Any",
          browserRequirements: "Requires a modern web browser",
          offers: { "@type": "Offer", price: "0", priceCurrency: "GBP" },
          featureList: [
            "Free online CV builder",
            "AI CV generator and rewrite",
            "Edit resume PDF online free",
            "ATS-friendly resume templates",
            "Download as PDF, Word or text",
          ],
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
          })),
        }}
      />

      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-12 pt-8 lg:grid-cols-[1.05fr_1fr] lg:pt-10">
        <div>
          <h1 className="text-[clamp(2.2rem,4.6vw,3.6rem)] font-extrabold leading-[1.05]">Online CV builder that gets you interviews</h1>
          <p className="mt-4 max-w-[34rem] text-lg text-ink-soft">
            A free AI CV generator: start from a template, or upload your resume to edit it online.
          </p>
          <div className="mt-6 flex flex-wrap gap-4">
            <ButtonLink href="/builder" size="lg">
              Build my CV
            </ButtonLink>
            <ButtonLink href="/fix" size="lg" variant="secondary">
              Fix my CV
            </ButtonLink>
          </div>
          <p className="mt-4 text-[0.95rem] font-medium">
            Free to use. No watermark. No sign-up to download.
          </p>
          <nav aria-label="About and legal" className="mt-5">
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[0.85rem] text-ink-soft">
              {[
                ["/about", "About Us"],
                ["/contact", "Contact Us"],
                ["/privacy", "Privacy Policy"],
                ["/terms", "Terms & Conditions"],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="hover:text-ink hover:underline">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <HeroMarkup />
      </section>

      <section aria-labelledby="how" className="border-y border-line bg-paper">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <h2 id="how" className="text-4xl font-bold">
            Two ways to get there
          </h2>
          <div className="mt-10 grid gap-12 md:grid-cols-2">
            <div>
              <h3 className="text-2xl font-bold">Starting from nothing</h3>
              <Steps items={buildSteps} />
              <ButtonLink href="/builder" variant="quiet" className="mt-6">
                Build my CV
              </ButtonLink>
            </div>
            <div className="md:border-l md:border-line md:pl-12">
              <h3 className="text-2xl font-bold">Starting from an old CV</h3>
              <Steps items={fixSteps} />
              <ButtonLink href="/fix" variant="quiet" className="mt-6">
                Fix my CV
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="templates" className="mx-auto max-w-6xl px-5 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="templates" className="text-4xl font-bold">
              Resume edit templates that put the words first
            </h2>
            <p className="mt-3 max-w-xl text-ink-soft">
              Each one changes colour, font and spacing, and you can swap between them without retyping a thing.
            </p>
          </div>
          <ButtonLink href="/templates" variant="quiet">
            See all templates
          </ButtonLink>
        </div>
        <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((template) => (
            <li key={template.id}>
              <Link href={`/builder?template=${template.id}`} className="group block">
                <CvSheet
                  cv={sampleCv}
                  settings={{ templateId: template.id }}
                  label={`Preview of the ${template.name} template with sample details`}
                  className="rounded-[3px] shadow-sheet-sm transition-transform duration-200 group-hover:-translate-y-1"
                />
                <span className="mt-4 block font-display text-xl font-bold">{template.name}</span>
                <span className="block text-[0.95rem] text-ink-soft">{template.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="benefits" className="border-y border-line bg-paper">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <h2 id="benefits" className="text-4xl font-bold">
            What you can count on
          </h2>
          <dl className="mt-10 grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map((benefit) => (
              <div key={benefit.title} className="border-t-2 border-ink py-5">
                <dt className="font-display text-xl font-bold">{benefit.title}</dt>
                <dd className="mt-2 text-ink-soft">{benefit.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <SeoContent />

      <section aria-labelledby="reviews" className="mx-auto max-w-6xl px-5 py-20">
        <h2 id="reviews" className="text-4xl font-bold">
          What people say
        </h2>
        <p className="mt-4 max-w-2xl rounded-lg border-2 border-dashed border-ink-soft p-6 text-ink-soft">
          Nothing yet. Build CV is new, and we would rather leave this space empty than fill it with invented quotes.
          Reviews from real users will appear here once we have them.
        </p>
      </section>

      <section id="faq" aria-labelledby="faq-title" className="border-t border-line bg-paper">
        <div className="mx-auto max-w-3xl px-5 py-20">
          <h2 id="faq-title" className="text-4xl font-bold">
            Frequently Asked Questions (FAQ)
          </h2>
          <div className="mt-8 border-b border-line">
            {faq.map((item) => (
              <details key={item.question} className="group border-t border-line">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <span
                    aria-hidden="true"
                    className="text-2xl leading-none transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="max-w-[62ch] pb-5 text-ink-soft">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="start" className="light-scope bg-marker">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5 py-14">
          <h2 id="start" className="text-3xl font-bold sm:text-4xl">
            Your next CV is a few minutes away
          </h2>
          <div className="flex flex-wrap gap-4">
            <ButtonLink href="/builder" size="lg" variant="secondary">
              Build my CV
            </ButtonLink>
            <ButtonLink href="/fix" size="lg" variant="secondary">
              Fix my CV
            </ButtonLink>
          </div>
        </div>
      </section>
      <StreakReward />
      <RaiseTicket />
    </>
  );
}
