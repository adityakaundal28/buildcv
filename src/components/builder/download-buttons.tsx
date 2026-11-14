"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { buttonClass } from "@/components/ui/button";
import type { CvDocument, CvSettings } from "@/lib/cv/schema";

export type Format = "pdf" | "docx" | "txt";

export const formats: { id: Format; label: string }[] = [
  { id: "pdf", label: "Download PDF" },
  { id: "docx", label: "Download Word" },
  { id: "txt", label: "Download plain text" },
];

function filenameFrom(response: Response, fallback: string): string {
  const match = /filename="([^"]+)"/.exec(response.headers.get("Content-Disposition") ?? "");
  return match?.[1] ?? fallback;
}

/** Asks the server for the file and saves it. Returns the saved file name; throws a readable Error on failure. */
export async function downloadCv(format: Format, cv: CvDocument, settings: CvSettings): Promise<string> {
  try {
    const response = await fetch(`/api/export/${format}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cv, settings }),
    });
    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      throw new Error(body?.error ?? "The file could not be created. Try again in a moment.");
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filenameFrom(response, `CV.${format}`);
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    return link.download;
  } catch (error) {
    throw error instanceof TypeError
      ? new Error("No connection to the server. Check your internet and try again.")
      : error;
  }
}

export function DownloadButtons({ cv, settings }: { cv: CvDocument; settings: CvSettings }) {
  const [busy, setBusy] = useState<Format | null>(null);
  const [message, setMessage] = useState<{ kind: "error" | "done"; text: string } | null>(null);

  async function download(format: Format) {
    setBusy(format);
    setMessage(null);
    try {
      const name = await downloadCv(format, cv, settings);
      setMessage({ kind: "done", text: `Downloaded ${name}.` });
    } catch (error) {
      setMessage({ kind: "error", text: (error as Error).message });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {formats.map((format, index) => (
          <button
            key={format.id}
            type="button"
            disabled={busy !== null}
            onClick={() => void download(format.id)}
            className={buttonClass(index === 0 ? "primary" : "secondary", "md")}
          >
            <Download size={17} aria-hidden="true" />
            {busy === format.id ? "Preparing…" : format.label}
          </button>
        ))}
      </div>
      <p role="status" className={`mt-3 min-h-6 text-[0.95rem] font-medium ${message?.kind === "error" ? "text-pen" : "text-ok"}`}>
        {message?.text}
      </p>
    </div>
  );
}
