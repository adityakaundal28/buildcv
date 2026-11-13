import { AlignmentType, BorderStyle, Document, HeadingLevel, Packer, Paragraph, TabStopType, TextRun } from "docx";
import { pageSpec } from "@/lib/cv/page";
import type { CvDocument, CvSettings } from "@/lib/cv/schema";

const FONTS: Record<CvSettings["font"], string> = {
  sans: "Arial",
  serif: "Georgia",
  humanist: "Calibri",
  times: "Times New Roman",
  garamond: "Garamond",
  verdana: "Verdana",
};

/** Body sizes in half-points, scaled by the chosen text size. */
const SIZE_SCALE: Record<CvSettings["fontSize"], number> = { small: 0.92, normal: 1, large: 1.1 };

/** Right-aligned tab stop at the text width of an A4 page with 2cm margins (in twips). */
const A4_RIGHT_TAB = 9638;

/** Line spacing in 240ths of a line, per line-height setting. */
const LINE: Record<CvSettings["lineHeight"], number> = { tight: 220, normal: 240, relaxed: 276, loose: 312 };
/** Space before headings and entries, per spacing setting. */
const GAP: Record<CvSettings["spacing"], number> = { compact: 0.78, normal: 1, relaxed: 1.22, spacious: 1.55 };

function range(start: string, end: string, current = false): string {
  const finish = current ? "Present" : end;
  return start && finish ? `${start} to ${finish}` : start || finish;
}

/**
 * Word export. Deliberately a simple single-column document with real
 * headings and bullets whatever template is chosen: that is the layout
 * application systems and recruiters' Word installs handle most reliably.
 */
export async function renderCvDocx(cv: CvDocument, settings: CvSettings): Promise<Buffer> {
  const accent = settings.accent.replace("#", "");
  const font = FONTS[settings.font];
  const text = settings.textColor.replace("#", "");
  const sz = (halfPoints: number) => Math.round(halfPoints * SIZE_SCALE[settings.fontSize]);
  const page = pageSpec(settings.pageSize);
  const RIGHT_TAB = A4_RIGHT_TAB + page.twipsW - pageSpec("a4").twipsW;
  const line = LINE[settings.lineHeight];
  const gap = GAP[settings.spacing];
  const children: Paragraph[] = [];

  const sectionHeading = (title: string) =>
    new Paragraph({
      heading: HeadingLevel.HEADING_2,
      spacing: { before: Math.round(280 * gap), after: Math.round(100 * gap), line },
      border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: accent, space: 2 } },
      children: [new TextRun({ text: title, bold: true, size: sz(24), color: accent, font })],
    });

  const entryHead = (title: string, dates: string) =>
    new Paragraph({
      spacing: { before: Math.round(140 * gap), line },
      tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }],
      children: [
        new TextRun({ text: title, bold: true, size: sz(22), font, color: text }),
        ...(dates ? [new TextRun({ text: `\t${dates}`, size: sz(20), color: "555555", font })] : []),
      ],
    });

  const plain = (value: string, color = text) =>
    new Paragraph({ spacing: { line }, children: [new TextRun({ text: value, size: sz(21), font, color })] });

  const bullet = (value: string) =>
    new Paragraph({ bullet: { level: 0 }, spacing: { before: Math.round(40 * gap), line }, children: [new TextRun({ text: value, size: sz(21), font, color: text })] });

  const { basics } = cv;
  children.push(
    new Paragraph({
      heading: HeadingLevel.TITLE,
      children: [new TextRun({ text: basics.fullName, bold: true, size: sz(48), color: accent, font })],
    }),
  );
  if (basics.headline) {
    children.push(new Paragraph({ children: [new TextRun({ text: basics.headline, size: sz(26), font, color: text })] }));
  }
  const contact = [basics.email, basics.phone, basics.location, ...basics.links.map((link) => link.url)].filter(Boolean);
  if (contact.length) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.LEFT,
        spacing: { before: Math.round(80 * gap), line },
        children: [new TextRun({ text: contact.join("  |  "), size: sz(20), color: "555555", font })],
      }),
    );
  }

  if (cv.summary) children.push(sectionHeading("Profile"), plain(cv.summary));

  if (cv.experience.length) {
    children.push(sectionHeading("Work Experience"));
    for (const job of cv.experience) {
      children.push(entryHead(job.role, range(job.start, job.end, job.current)));
      const sub = [job.company, job.location].filter(Boolean).join(", ");
      if (sub) children.push(plain(sub, "555555"));
      job.bullets.filter(Boolean).forEach((item) => children.push(bullet(item)));
    }
  }

  if (cv.education.length) {
    children.push(sectionHeading("Education"));
    for (const item of cv.education) {
      children.push(entryHead(item.qualification, range(item.start, item.end)));
      const sub = [item.institution, item.location].filter(Boolean).join(", ");
      if (sub) children.push(plain(sub, "555555"));
      if (item.details) children.push(plain(item.details));
    }
  }

  if (cv.skills.length) children.push(sectionHeading("Skills"), plain(cv.skills.join(", ")));

  if (cv.certifications.length) {
    children.push(sectionHeading("Certifications"));
    cv.certifications.forEach((cert) => children.push(plain([cert.name, cert.issuer, cert.year].filter(Boolean).join(", "))));
  }

  if (cv.languages.length) {
    children.push(sectionHeading("Languages"));
    cv.languages.forEach((lang) => children.push(plain(lang.level ? `${lang.name} (${lang.level})` : lang.name)));
  }

  for (const section of cv.custom) {
    if (!section.items.length) continue;
    children.push(sectionHeading(section.title));
    section.items.forEach((item) => children.push(bullet(item)));
  }

  const doc = new Document({
    creator: "Build CV",
    title: `${basics.fullName} CV`,
    sections: [
      {
        properties: { page: { size: { width: page.twipsW, height: page.twipsH }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
        children,
      },
    ],
  });
  return Packer.toBuffer(doc);
}
