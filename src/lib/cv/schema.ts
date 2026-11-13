import { z } from "zod";

/**
 * The single CV document shape. The builder, the upload parser, every
 * template and every export format (PDF, DOCX, TXT) read and write this.
 */

const text = (max: number) => z.string().trim().max(max);

export const linkSchema = z.object({
  label: text(40),
  url: text(300),
});

export const basicsSchema = z.object({
  fullName: text(120),
  headline: text(120).default(""),
  email: text(200).default(""),
  phone: text(40).default(""),
  location: text(120).default(""),
  links: z.array(linkSchema).max(6).default([]),
  /** Only inline images are allowed, so rendering a CV never fetches a remote URL. */
  photoUrl: z
    .string()
    .max(400_000)
    .regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/)
    .optional(),
});

export const experienceSchema = z.object({
  id: text(40),
  role: text(120),
  company: text(120),
  location: text(120).default(""),
  start: text(30).default(""),
  end: text(30).default(""),
  current: z.boolean().default(false),
  bullets: z.array(text(500)).max(12).default([]),
});

export const educationSchema = z.object({
  id: text(40),
  qualification: text(160),
  institution: text(160),
  location: text(120).default(""),
  start: text(30).default(""),
  end: text(30).default(""),
  details: text(600).default(""),
});

export const certificationSchema = z.object({
  id: text(40),
  name: text(160),
  issuer: text(160).default(""),
  year: text(10).default(""),
});

export const languageSchema = z.object({
  id: text(40),
  name: text(60),
  level: text(60).default(""),
});

export const customSectionSchema = z.object({
  id: text(40),
  title: text(60),
  items: z.array(text(500)).max(12).default([]),
});

export const cvDocumentSchema = z.object({
  basics: basicsSchema,
  summary: text(1500).default(""),
  experience: z.array(experienceSchema).max(20).default([]),
  education: z.array(educationSchema).max(10).default([]),
  skills: z.array(text(60)).max(40).default([]),
  certifications: z.array(certificationSchema).max(15).default([]),
  languages: z.array(languageSchema).max(10).default([]),
  custom: z.array(customSectionSchema).max(6).default([]),
});

export const cvFontSchema = z.enum(["sans", "serif", "humanist", "times", "garamond", "verdana"]);
export const cvSpacingSchema = z.enum(["compact", "normal", "relaxed", "spacious"]);
export const cvLineHeightSchema = z.enum(["tight", "normal", "relaxed", "loose"]);
export const cvPageSizeSchema = z.enum(["a4", "letter", "legal", "executive"]);
export const cvFontSizeSchema = z.enum(["small", "normal", "large"]);

const hexColour = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const cvSettingsSchema = z.object({
  templateId: text(40).default("ledger"),
  accent: hexColour.default("#1d3f72"),
  font: cvFontSchema.default("sans"),
  spacing: cvSpacingSchema.default("normal"),
  fontSize: cvFontSizeSchema.default("normal"),
  lineHeight: cvLineHeightSchema.default("normal"),
  pageSize: cvPageSizeSchema.default("a4"),
  textColor: hexColour.default("#1c2430"),
});

export type CvDocument = z.infer<typeof cvDocumentSchema>;
export type CvSettings = z.infer<typeof cvSettingsSchema>;
export type CvExperience = z.infer<typeof experienceSchema>;
export type CvEducation = z.infer<typeof educationSchema>;
export type CvFont = z.infer<typeof cvFontSchema>;
export type CvSpacing = z.infer<typeof cvSpacingSchema>;
export type CvLineHeight = z.infer<typeof cvLineHeightSchema>;
export type CvPageSize = z.infer<typeof cvPageSizeSchema>;
export type CvFontSize = z.infer<typeof cvFontSizeSchema>;

export const defaultSettings: CvSettings = cvSettingsSchema.parse({});

/**
 * Trims every field of a CV to the limits above so it always passes validation.
 * Used before a CV is stored, so one over-long line can never cause the whole CV to be discarded.
 */
export function fitCv(input: CvDocument): CvDocument {
  const clip = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");
  const list = <T,>(value: T[] | undefined, max: number): T[] => (Array.isArray(value) ? value.slice(0, max) : []);
  const strings = (value: string[] | undefined, max: number, each: number) =>
    list(value, max).map((item) => clip(item, each));
  const b = input.basics;
  const photo = b?.photoUrl;
  const photoOk = typeof photo === "string" && photo.length <= 400_000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(photo);

  return {
    basics: {
      fullName: clip(b?.fullName, 120),
      headline: clip(b?.headline, 120),
      email: clip(b?.email, 200),
      phone: clip(b?.phone, 40),
      location: clip(b?.location, 120),
      links: list(b?.links, 6).map((link) => ({ label: clip(link.label, 40), url: clip(link.url, 300) })),
      ...(photoOk ? { photoUrl: photo } : {}),
    },
    summary: clip(input.summary, 1500),
    experience: list(input.experience, 20).map((job) => ({
      id: clip(job.id, 40),
      role: clip(job.role, 120),
      company: clip(job.company, 120),
      location: clip(job.location, 120),
      start: clip(job.start, 30),
      end: clip(job.end, 30),
      current: Boolean(job.current),
      bullets: strings(job.bullets, 12, 500),
    })),
    education: list(input.education, 10).map((item) => ({
      id: clip(item.id, 40),
      qualification: clip(item.qualification, 160),
      institution: clip(item.institution, 160),
      location: clip(item.location, 120),
      start: clip(item.start, 30),
      end: clip(item.end, 30),
      details: clip(item.details, 600),
    })),
    skills: strings(input.skills, 40, 60),
    certifications: list(input.certifications, 15).map((item) => ({
      id: clip(item.id, 40),
      name: clip(item.name, 160),
      issuer: clip(item.issuer, 160),
      year: clip(item.year, 10),
    })),
    languages: list(input.languages, 10).map((item) => ({
      id: clip(item.id, 40),
      name: clip(item.name, 60),
      level: clip(item.level, 60),
    })),
    custom: list(input.custom, 6).map((section) => ({
      id: clip(section.id, 40),
      title: clip(section.title, 60),
      items: strings(section.items, 12, 500),
    })),
  };
}

export function emptyCv(): CvDocument {
  return cvDocumentSchema.parse({ basics: { fullName: "" } });
}
