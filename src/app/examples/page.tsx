import type { Metadata } from "next";
import Link from "next/link";
import { CvSheet } from "@/components/templates/cv-sheet";
import { examples } from "@/content/examples";

export const metadata: Metadata = {
  title: "CV examples by job",
  description: `${examples.length} example CVs for different jobs and career stages, from student to project manager. Open any one in the builder and make it yours.`,
  alternates: { canonical: "/examples" },
};

export default function ExamplesPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <h1 className="text-5xl font-extrabold">CV examples</h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-soft">
        {examples.length} complete CVs for different jobs. The people and employers are made up; the structure and
        wording are what to copy. Open one in the builder and replace the details with your own.
      </p>
      <ul className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {examples.map((example) => (
          <li key={example.slug}>
            <Link href={`/examples/${example.slug}`} className="group block">
              <CvSheet
                cv={example.cv}
                settings={{ templateId: example.templateId }}
                label={`Example ${example.role} CV`}
                className="rounded-[3px] shadow-sheet-sm transition-transform duration-200 group-hover:-translate-y-1"
              />
              <span className="mt-4 block font-display text-xl font-bold group-hover:underline">{example.role} CV</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
