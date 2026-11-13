import type { CvPageSize } from "./schema";

export interface PageSpec {
  label: string;
  /** Physical size in millimetres. */
  widthMm: number;
  heightMm: number;
  /** Size in sheet units, where an A4 page is 794 units wide (1 unit = 1 CSS pixel at 96dpi). */
  width: number;
  height: number;
  /** Word page size in twips. */
  twipsW: number;
  twipsH: number;
  /** Playwright / CSS `@page` size keyword. */
  css: string;
  pdf: "A4" | "Letter" | "Legal";
}

const unit = (mm: number) => Math.round((mm * 96) / 25.4);
const twips = (mm: number) => Math.round((mm * 1440) / 25.4);

function spec(label: string, widthMm: number, heightMm: number, css: string, pdf: PageSpec["pdf"]): PageSpec {
  return { label, widthMm, heightMm, width: unit(widthMm), height: unit(heightMm), twipsW: twips(widthMm), twipsH: twips(heightMm), css, pdf };
}

/** The four paper sizes the builder offers. */
export const PAGE_SIZES: Record<CvPageSize, PageSpec> = {
  a4: spec("A4 (210 × 297 mm)", 210, 297, "A4", "A4"),
  letter: spec("US Letter (8.5 × 11 in)", 215.9, 279.4, "Letter", "Letter"),
  legal: spec("US Legal (8.5 × 14 in)", 215.9, 355.6, "Legal", "Legal"),
  executive: spec("Executive (7.25 × 10.5 in)", 184.15, 266.7, "184.15mm 266.7mm", "A4"),
};

export function pageSpec(size: CvPageSize | undefined): PageSpec {
  return PAGE_SIZES[size ?? "a4"];
}
