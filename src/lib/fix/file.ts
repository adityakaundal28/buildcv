/**
 * Upload validation that looks at the bytes, never the file name or the
 * browser-supplied MIME type.
 */

// Netlify (and Vercel) functions reject request bodies above roughly 4.5 MB, so stay under that.
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
const MAX_UNZIPPED_BYTES = 60 * 1024 * 1024;

export type UploadKind = "pdf" | "docx";

export type FileCheck = { ok: true; kind: UploadKind } | { ok: false; message: string };

const ZIP_LOCAL = Buffer.from([0x50, 0x4b, 0x03, 0x04]);
const ZIP_CENTRAL = 0x02014b50;

/** Lists entry names and total uncompressed size from a zip's central directory, without inflating anything. */
export function readZipDirectory(buffer: Buffer): { names: string[]; uncompressed: number } {
  const names: string[] = [];
  let uncompressed = 0;
  let offset = buffer.indexOf(Buffer.from([0x50, 0x4b, 0x01, 0x02]));
  while (offset >= 0 && offset + 46 <= buffer.length && buffer.readUInt32LE(offset) === ZIP_CENTRAL) {
    uncompressed += buffer.readUInt32LE(offset + 24);
    const nameLength = buffer.readUInt16LE(offset + 28);
    const extraLength = buffer.readUInt16LE(offset + 30);
    const commentLength = buffer.readUInt16LE(offset + 32);
    names.push(buffer.toString("utf8", offset + 46, offset + 46 + nameLength));
    offset += 46 + nameLength + extraLength + commentLength;
  }
  return { names, uncompressed };
}

export function checkUpload(buffer: Buffer): FileCheck {
  if (buffer.length === 0) return { ok: false, message: "That file is empty. Choose a PDF or Word (.docx) CV." };
  if (buffer.length > MAX_UPLOAD_BYTES) {
    return { ok: false, message: "That file is larger than 4 MB. Export a smaller PDF or remove large images, then try again." };
  }

  // PDF: "%PDF-" within the first kilobyte (some writers add a few leading bytes).
  if (buffer.subarray(0, 1024).includes("%PDF-")) return { ok: true, kind: "pdf" };

  if (buffer.subarray(0, 4).equals(ZIP_LOCAL)) {
    const { names, uncompressed } = readZipDirectory(buffer);
    if (uncompressed > MAX_UNZIPPED_BYTES) {
      return { ok: false, message: "That Word file expands to an unusually large size and was not opened." };
    }
    if (names.includes("word/document.xml")) {
      if (names.some((name) => name.toLowerCase().endsWith("vbaproject.bin"))) {
        return { ok: false, message: "That Word file contains macros. Save it as a normal .docx without macros and try again." };
      }
      return { ok: true, kind: "docx" };
    }
  }

  // Old binary .doc files start with the OLE compound-file signature.
  if (buffer.subarray(0, 4).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0]))) {
    return { ok: false, message: "Old .doc files are not supported. Open it in Word, save as .docx or PDF, and upload that." };
  }
  return { ok: false, message: "That file is not a PDF or Word (.docx) document. Check the file and try again." };
}

/** A display-safe version of an uploaded file name: no paths, control characters or odd symbols. */
export function sanitiseFilename(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "";
  const cleaned = base
    .normalize("NFKC")
    .replace(/[\u0000-\u001f\u007f<>:"|?*]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);
  return cleaned || "cv";
}
