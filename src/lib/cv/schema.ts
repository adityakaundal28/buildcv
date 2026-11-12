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
export const cvSpacingSchema = z.enum(["compact", "normal", "relaxed"]);
export const cvFontSizeSchema = z.enum(["small", "normal", "large"]);

const hexColour = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const cvSettingsSchema = z.object({
  templateId: text(40).default("ledger"),
  accent: hexColour.default("#1d3f72"),
  font: cvFontSchema.default("sans"),
  spacing: cvSpacingSchema.default("normal"),
  fontSize: cvFontSizeSchema.default("normal"),
  textColor: hexColour.default("#1c2430"),
});

export type CvDocument = z.infer<typeof cvDocumentSchema>;
export type CvSettings = z.infer<typeof cvSettingsSchema>;
export type CvExperience = z.infer<typeof experienceSchema>;
export type CvEducation = z.infer<typeof educationSchema>;
export type CvFont = z.infer<typeof cvFontSchema>;
export type CvSpacing = z.infer<typeof cvSpacingSchema>;
export type CvFontSize = z.infer<typeof cvFontSizeSchema>;

export const defaultSettings: CvSettings = cvSettingsSchema.parse({});

export function emptyCv(): CvDocument {
  return cvDocumentSchema.parse({ basics: { fullName: "" } });
}
