import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Cover letter builder",
  description: "A free cover letter builder to match your CV is on the way. Here is how to write a good cover letter in the meantime.",
  alternates: { canonical: "/cover-letter" },
};

export default function CoverLetterPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-14">
      <h1 className="text-5xl font-extrabold">Cover letter builder</h1>
      <p className="mt-4 rounded-lg border-2 border-dashed border-ink-soft p-5 text-lg">
        This is not built yet. A cover letter builder that matches your CV template is planned as the next feature
        after the CV tools.
      </p>
      <div className="prose mt-10">
        <h2>Writing one by hand in the meantime</h2>
        <p>A cover letter is three short paragraphs and should fit on half a page.</p>
        <ol>
          <li>
            <strong>Why this job.</strong> Name the role and one specific reason you want to do it at this employer.
          </li>
          <li>
            <strong>Why you.</strong> Two or three things from your CV that match what the advert asks for, with a
            number or result for each.
          </li>
          <li>
            <strong>What next.</strong> Say when you are available and that you would welcome an interview.
          </li>
        </ol>
        <p>Address it to a named person where you can, and use the same font and heading as your CV.</p>
      </div>
      <ButtonLink href="/builder" size="lg" className="mt-10">
        Build my CV
      </ButtonLink>
    </div>
  );
}
