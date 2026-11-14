"use client";

import { Download } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { downloadCv, formats, type Format } from "@/components/builder/download-buttons";
import type { CvDocument, CvSettings } from "@/lib/cv/schema";

/** One Download button that opens a short menu of file types. */
export function DownloadMenu({ cv, settings }: { cv: CvDocument; settings: CvSettings }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<Format | null>(null);
  const [message, setMessage] = useState<{ kind: "error" | "done"; text: string } | null>(null);
  const root = useRef<HTMLDivElement>(null);

  // Close on outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function choose(format: Format) {
    setBusy(format);
    setMessage(null);
    try {
      const name = await downloadCv(format, cv, settings);
      setMessage({ kind: "done", text: `Downloaded ${name}` });
      setOpen(false);
    } catch (error) {
      setMessage({ kind: "error", text: (error as Error).message });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-md border-2 border-ink bg-ink px-3 text-sm font-semibold text-paper hover:opacity-90"
      >
        <Download size={16} aria-hidden="true" />
        {busy ? "Preparing…" : "Download"}
      </button>
      {open && (
        <ul
          role="menu"
          className="absolute right-0 z-20 mt-1 w-48 overflow-hidden rounded-md border-2 border-ink bg-paper text-sm shadow-lg"
        >
          {formats.map((format) => (
            <li key={format.id} role="none">
              <button
                type="button"
                role="menuitem"
                disabled={busy !== null}
                onClick={() => void choose(format.id)}
                className="block w-full px-3 py-2 text-left font-semibold text-ink hover:bg-desk-deep disabled:opacity-50"
              >
                {format.label.replace("Download ", "").replace(/^./, (letter) => letter.toUpperCase())}
              </button>
            </li>
          ))}
        </ul>
      )}
      {message && (
        <p
          role="status"
          className={`absolute right-0 top-full z-10 mt-1 w-60 rounded-md bg-paper p-2 text-xs font-medium shadow ${
            message.kind === "error" ? "text-pen" : "text-ok"
          } ${open ? "hidden" : ""}`}
        >
          {message.text}
        </p>
      )}
    </div>
  );
}
