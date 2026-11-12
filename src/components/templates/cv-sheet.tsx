import type { CSSProperties } from "react";
import type { CvDocument, CvSettings } from "@/lib/cv/schema";
import { cn } from "@/lib/utils";
import { getTemplate } from "./registry";

interface CvSheetProps {
  cv: CvDocument;
  settings: Pick<CvSettings, "templateId"> & Partial<CvSettings>;
  className?: string;
  /** Decorative thumbnails are hidden from assistive tech and given a label instead. */
  label?: string;
  /** Let the sheet grow past one page instead of cropping it (used by the live preview). */
  flow?: boolean;
}

/** Renders a CV in the chosen template, scaled to the width of its container. */
export function CvSheet({ cv, settings, className, label, flow }: CvSheetProps) {
  const template = getTemplate(settings.templateId);
  const Template = template.component;
  const style = {
    "--cv-accent": settings.accent ?? template.defaultAccent,
    ...(settings.textColor ? { "--cv-text": settings.textColor } : {}),
  } as CSSProperties;

  return (
    <div className={cn("cv-frame", flow && "cv-frame-flow", className)} role={label ? "img" : undefined} aria-label={label}>
      <div
        className="cv-sheet"
        data-font={settings.font ?? "sans"}
        data-spacing={settings.spacing ?? "normal"}
        data-size={settings.fontSize ?? "normal"}
        style={style}
        aria-hidden={label ? true : undefined}
      >
        <Template cv={cv} />
      </div>
    </div>
  );
}
