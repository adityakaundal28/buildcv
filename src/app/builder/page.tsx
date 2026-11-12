import type { Metadata } from "next";
import { Builder } from "@/components/builder/builder";

export const metadata: Metadata = {
  title: "CV builder",
  description: "Build your CV step by step with a live preview, then download it as PDF, Word or plain text for free.",
  alternates: { canonical: "/builder" },
};

export default function BuilderPage() {
  return <Builder />;
}
