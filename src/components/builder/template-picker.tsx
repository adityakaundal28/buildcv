"use client";

import { CvSheet } from "@/components/templates/cv-sheet";
import { templates } from "@/components/templates/registry";
import { useBuilder } from "@/lib/builder/store";
import { sampleCv } from "@/lib/cv/sample";
import { cn } from "@/lib/utils";

/** Template thumbnails as a radio group. Shows the user's own CV once it has some content. */
export function TemplatePicker({ columns = "grid-cols-2 sm:grid-cols-3" }: { columns?: string }) {
  const { cv, settings, updateSettings } = useBuilder();
  const previewCv = cv.basics.fullName && cv.experience.length > 0 ? cv : sampleCv;

  return (
    <div role="radiogroup" aria-label="Template" className={cn("grid gap-4", columns)}>
      {templates.map((template) => {
        const selected = settings.templateId === template.id;
        return (
          <button
            key={template.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => updateSettings({ templateId: template.id, accent: template.defaultAccent })}
            className={cn(
              "rounded-lg border-2 bg-paper p-2 text-left",
              selected ? "border-ink shadow-[3px_3px_0_var(--marker-deep)]" : "border-line hover:border-ink-soft",
            )}
          >
            <span aria-hidden="true" className="pointer-events-none block">
              <CvSheet cv={previewCv} settings={{ templateId: template.id }} />
            </span>
            <span className="mt-2 block font-display font-bold">{template.name}</span>
            <span className="block text-sm text-ink-soft">{template.columns === 1 ? "One column" : "Two columns"}</span>
          </button>
        );
      })}
    </div>
  );
}
