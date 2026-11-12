import { z } from "zod";
import { cvDocumentSchema, cvSettingsSchema, type CvDocument, type CvSettings } from "@/lib/cv/schema";
import { renderCvDocx } from "@/lib/export/docx";
import { renderCvHtml } from "@/lib/export/html";
import { renderPdf } from "@/lib/export/pdf";
import { renderCvText } from "@/lib/export/text";

export const exportFormatSchema = z.enum(["pdf", "docx", "txt"]);
export type ExportFormat = z.infer<typeof exportFormatSchema>;

export const exportRequestSchema = z.object({
  cv: cvDocumentSchema,
  settings: cvSettingsSchema,
});

export interface ExportedFile {
  body: Buffer;
  contentType: string;
  filename: string;
}

const CONTENT_TYPES: Record<ExportFormat, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  txt: "text/plain; charset=utf-8",
};

/** ASCII-only file name built from the person's name, safe for a Content-Disposition header. */
export function exportFilename(fullName: string, format: ExportFormat): string {
  const base = fullName
    .normalize("NFKD")
    .replace(/[^\x20-\x7e]/g, "")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${base ? `${base}-CV` : "CV"}.${format}`;
}

export async function exportCv(format: ExportFormat, cv: CvDocument, settings: CvSettings): Promise<ExportedFile> {
  const filename = exportFilename(cv.basics.fullName, format);
  const contentType = CONTENT_TYPES[format];
  switch (format) {
    case "pdf":
      return { body: await renderPdf(await renderCvHtml(cv, settings)), contentType, filename };
    case "docx":
      return { body: await renderCvDocx(cv, settings), contentType, filename };
    case "txt":
      return { body: Buffer.from(renderCvText(cv), "utf8"), contentType, filename };
  }
}
