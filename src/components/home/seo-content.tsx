import Link from "next/link";

/** Long-form homepage copy for search. Keep the facts here in line with what the product really does. */
export function SeoContent() {
  return (
    <section aria-labelledby="about-tool" className="mx-auto max-w-3xl px-5 py-20">
      <h2 id="about-tool" className="text-4xl font-bold">
        The free online CV builder with AI
      </h2>
      <div className="mt-6 space-y-5 text-ink-soft">
        <p>
          Build CV is a free online CV builder that helps you make a professional, ATS-friendly resume in minutes. You
          do not need design skills, a paid plan or even an account. Pick a template, add your details, check your
          score and download your file. It also works as an AI CV generator, because the built-in assistant suggests
          clearer wording for your profile and job bullets while you stay in charge of every word.
        </p>

        <h3 className="pt-2 font-display text-2xl font-bold text-ink">How to make a resume online</h3>
        <p>
          If you are wondering how to make a resume, start with the{" "}
          <Link href="/builder" className="underline">
            CV builder
          </Link>
          . Choose one of the clean layouts, then work through short steps: your profile, your experience, your
          education and skills, and a final review. A live preview updates as you type, so you always see what an
          employer will see. Each section has suggested phrases for your kind of job, which helps when the blank page
          feels hard. Our{" "}
          <Link href="/advice/how-to-write-a-cv" className="underline">
            guide to writing a CV
          </Link>{" "}
          and our{" "}
          <Link href="/examples" className="underline">
            CV examples by job
          </Link>{" "}
          show what good looks like.
        </p>

        <h3 className="pt-2 font-display text-2xl font-bold text-ink">Resume edit online free, including PDF</h3>
        <p>
          Already have a resume? You can edit it online for free. Upload a PDF or Word file to{" "}
          <Link href="/fix" className="underline">
            Fix my CV
          </Link>{" "}
          and we read the text, score it out of 100 and show the reasons behind each point. The AI then suggests a
          rewrite line by line. You accept or reject every change, so it works as a resume edit tool with AI that never
          takes over. This is the simplest way to edit a resume PDF without retyping it, and you can download the
          result as PDF, Word or plain text.
        </p>
        <p>
          Many people ask how to edit a resume on Indeed. Open your Indeed profile and change the resume text in place.
          If you want stronger wording and a better layout, download your resume from Indeed, improve it here, then
          upload the new version back to Indeed.
        </p>

        <h3 className="pt-2 font-display text-2xl font-bold text-ink">
          Resume edit templates that applicant systems can read
        </h3>
        <p>
          Every resume edit template on the site uses real, selectable text, standard headings and a simple reading
          order. That matters because many employers run your application through an applicant tracking system before
          a person sees it. Fancy graphics and text boxes can confuse those systems, so our{" "}
          <Link href="/templates" className="underline">
            templates
          </Link>{" "}
          keep the design light and put the words first. You can switch templates at any point without losing your
          content, and you can change colours, fonts and spacing to suit you. Our{" "}
          <Link href="/advice/ats-cv-tips" className="underline">
            ATS tips
          </Link>{" "}
          explain the rules in plain English.
        </p>

        <h3 className="pt-2 font-display text-2xl font-bold text-ink">Why choose this free online CV builder</h3>
        <ul className="list-disc space-y-2 pl-6">
          <li>Free from start to finish, with no paywall at the download button and no watermark.</li>
          <li>No sign-up needed. Create an account only if you want to save CVs and edit them later.</li>
          <li>AI wording help that keeps your employers, dates and numbers exactly as you entered them.</li>
          <li>A transparent score with a checklist you can read, so you know what to improve.</li>
          <li>Your CV stays in your own browser, and guest uploads are read and then discarded.</li>
        </ul>

        <p>
          Unlike many resume sites, the free online CV builder does not hold your finished file hostage. You can
          download as many versions as you like, tailor one for each job you apply to, and come back to refine it
          whenever your experience changes.
        </p>

        <h3 className="pt-2 font-display text-2xl font-bold text-ink">Who it is for</h3>
        <p>
          Students writing a first CV, graduates applying for entry-level jobs, career changers who need a fresh start
          and experienced professionals who want a cleaner document all use the same tool. Whether you need a quick edit
          before a deadline or a complete new resume, you can go from blank page to finished file in one sitting. Start
          with{" "}
          <Link href="/builder" className="underline">
            Build my CV
          </Link>{" "}
          or{" "}
          <Link href="/fix" className="underline">
            Fix my CV
          </Link>{" "}
          and have an interview-ready document today.
        </p>
      </div>
    </section>
  );
}
