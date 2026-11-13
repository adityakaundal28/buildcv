import { readFileSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { CvSheet } from "@/components/templates/cv-sheet";
import { pageSpec } from "@/lib/cv/page";
import type { CvDocument, CvSettings } from "@/lib/cv/schema";

// Same stylesheet the live preview uses, so the PDF matches it.
const templateCss = readFileSync(path.join(process.cwd(), "src/components/templates/templates.css"), "utf8");

const printCss = (size: string, width: number) => `
@page { size: ${size}; margin: 0; }
html, body { margin: 0; padding: 0; background: #fff; }
.cv-frame { aspect-ratio: auto; overflow: visible; width: ${width}px; }
.cv-sheet { --u: 1px; }
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
`;

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** A complete, script-free HTML document for one CV, ready to print to PDF. */
export async function renderCvHtml(cv: CvDocument, settings: CvSettings): Promise<string> {
  // Imported lazily: react-dom/server may not be imported statically from server component graphs.
  const { renderToStaticMarkup } = await import("react-dom/server");
  const body = renderToStaticMarkup(createElement(CvSheet, { cv, settings, flow: true }));
  const page = pageSpec(settings.pageSize);
  const title = escapeHtml(`${cv.basics.fullName || "CV"} CV`);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title><style>${templateCss}${printCss(page.css, page.width)}</style></head><body>${body}</body></html>`;
}
