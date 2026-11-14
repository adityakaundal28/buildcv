import type { Metadata } from "next";
import { Builder } from "@/components/builder/builder";

export const metadata: Metadata = {
  title: "Free Online CV Builder: Make a Resume Step by Step",
  description: "Use our free online CV builder to make a resume with a live preview and AI-assisted wording. Download as PDF, Word or text. No watermark.",
  alternates: { canonical: "/builder" },
};

export default function BuilderPage() {
  return <Builder />;
}
