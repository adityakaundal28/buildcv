import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "How to reach Build CV with a question, a problem or a request about your data.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-14">
      <h1 className="text-5xl font-extrabold">Contact</h1>
      <div className="prose mt-8">
        <p>
          Email <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>. We read everything and aim to reply
          within a few working days.
        </p>
        <h2>It helps to include</h2>
        <ul>
          <li>What you were trying to do, and what happened instead.</li>
          <li>The page you were on, and the browser and device you were using.</li>
          <li>For data requests, the email address on your account.</li>
        </ul>
        <p>
          Please do not attach your CV unless we ask for it. For anything about your personal data, see the{" "}
          <Link href="/privacy">privacy policy</Link> first; you can delete your account and data yourself from your account
          settings.
        </p>
      </div>
    </div>
  );
}
