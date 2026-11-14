import type { Metadata } from "next";
import { CvSheet } from "@/components/templates/cv-sheet";
import { templates } from "@/components/templates/registry";
import { ButtonLink } from "@/components/ui/button";
import { sampleCv } from "@/lib/cv/sample";

export const metadata: Metadata = {
  title: "Free Resume Edit Templates: ATS-Friendly CV Templates",
  description:
    "Free editable CV and resume templates built for applicant tracking systems. Single and two-column layouts with real text. Edit online and download.",
  alternates: { canonical: "/templates" },
};

export default function TemplatesPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14">
      <h1 className="text-5xl font-extrabold">CV templates</h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-soft">
        Every template uses real text and standard headings so application systems can read it. The previews below
        show a made-up person; your own details replace them in the builder.
      </p>
      <ul className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {templates.map((template) => (
          <li key={template.id}>
            <CvSheet
              cv={sampleCv}
              settings={{ templateId: template.id }}
              label={`Preview of the ${template.name} template with sample details`}
              className="rounded-[3px] shadow-sheet-sm"
            />
            <h2 className="mt-5 text-2xl font-bold">{template.name}</h2>
            <p className="mt-1 text-[0.95rem] text-ink-soft">
              {template.columns === 1 ? "One column. " : "Two columns. "}
              {template.description}
            </p>
            <ButtonLink href={`/builder?template=${template.id}`} variant="secondary" className="mt-4">
              Use {template.name}
            </ButtonLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
