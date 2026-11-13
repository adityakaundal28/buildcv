"use client";

import { ArrowRight, X } from "lucide-react";
import { useEffect, useState } from "react";

/**
 * A short-lived tip placed in the toolbar row, immediately to the left of the Edit button, with an
 * arrow pointing at it. It takes its own space in the row instead of floating, so it never covers the CV.
 */
export function EditHint({ seconds = 9 }: { seconds?: number }) {
  const [open, setOpen] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setOpen(false), seconds * 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  if (!open) return null;

  return (
    <span
      role="status"
      className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-paper py-1 pl-2.5 pr-1 text-sm text-ink"
    >
      <span>
        <strong>Want to change something?</strong> Click Edit
      </span>
      <ArrowRight size={16} aria-hidden="true" className="shrink-0 text-marker-deep motion-safe:animate-pulse" />
      <button
        type="button"
        onClick={() => setOpen(false)}
        aria-label="Dismiss this tip"
        className="rounded p-0.5 text-ink-soft hover:bg-desk-deep hover:text-ink"
      >
        <X size={14} aria-hidden="true" />
      </button>
    </span>
  );
}
