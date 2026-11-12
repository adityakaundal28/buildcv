import type { Metadata } from "next";
import { FixFlow } from "@/components/fix/fix-flow";

export const metadata: Metadata = {
  title: "Fix my CV: free CV checker and rewrite",
  description:
    "Upload your CV as a PDF or Word file to get a score out of 100 with clear reasons, then a suggested rewrite you accept or reject line by line. Free.",
  alternates: { canonical: "/fix" },
};

export default function FixPage() {
  return <FixFlow />;
}
