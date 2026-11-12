import type { UploadKind } from "./file";

export const MAX_CV_CHARS = 30_000;
/** Below this much text a PDF is almost certainly a scan (an image of a CV). */
export const MIN_TEXT_CHARS = 200;

export interface ExtractedText {
  text: string;
  pages: number;
  /** True when the text was cut to MAX_CV_CHARS. */
  truncated: boolean;
}

function tidy(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")
    .replace(/[ \t ]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

async function extractPdf(buffer: Buffer): Promise<{ text: string; pages: number }> {
  // unpdf bundles a serverless build of PDF.js: it parses the file but never runs embedded scripts.
  const { extractText, getDocumentProxy } = await import("unpdf");
  const pdf = await getDocumentProxy(new Uint8Array(buffer));
  const { totalPages, text } = await extractText(pdf, { mergePages: false });
  return { text: text.join("\n\n"), pages: totalPages };
}

async function extractDocx(buffer: Buffer): Promise<{ text: string; pages: number }> {
  // mammoth reads the document XML only; macros and embedded objects are ignored.
  const mammoth = await import("mammoth");
  const { value } = await mammoth.extractRawText({ buffer });
  // Word files carry no page count; estimate at roughly 3,000 characters a page.
  return { text: value, pages: Math.max(1, Math.round(value.length / 3000)) };
}

const EXTRACT_TIMEOUT_MS = 15_000;

/** Pulls plain text out of an uploaded CV. Throws if the file cannot be read. */
export async function extractCvText(buffer: Buffer, kind: UploadKind): Promise<ExtractedText> {
  const work = kind === "pdf" ? extractPdf(buffer) : extractDocx(buffer);
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("extract timeout")), EXTRACT_TIMEOUT_MS);
  });
  try {
    const { text, pages } = await Promise.race([work, timeout]);
    const clean = tidy(text);
    return { text: clean.slice(0, MAX_CV_CHARS), pages, truncated: clean.length > MAX_CV_CHARS };
  } finally {
    clearTimeout(timer);
  }
}
