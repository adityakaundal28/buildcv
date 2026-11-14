import type { Metadata } from "next";
import { FixFlow } from "@/components/fix/fix-flow";

export const metadata: Metadata = {
  title: "Resume Edit Online Free: AI CV Checker & Rewrite",
  description:
    "Edit your resume PDF online for free. Upload a PDF or Word CV, get a score out of 100, then accept or reject AI rewrites line by line.",
  alternates: { canonical: "/fix" },
};

export default function FixPage() {
  return <FixFlow />;
}
