import { z } from "zod";

/**
 * Shapes the model must return. Kept free of length limits because JSON-schema
 * constrained output does not support them; limits are applied when the result
 * is mapped onto the app's own CV schema.
 */

export const parsedCvSchema = z.object({
  full_name: z.string(),
  headline: z.string(),
  email: z.string(),
  phone: z.string(),
  location: z.string(),
  links: z.array(z.object({ label: z.string(), url: z.string() })),
  summary: z.string(),
  experience: z.array(
    z.object({
      role: z.string(),
      company: z.string(),
      location: z.string(),
      start: z.string(),
      end: z.string(),
      current: z.boolean(),
      bullets: z.array(z.string()),
    }),
  ),
  education: z.array(
    z.object({
      qualification: z.string(),
      institution: z.string(),
      location: z.string(),
      start: z.string(),
      end: z.string(),
      details: z.string(),
    }),
  ),
  skills: z.array(z.string()),
  certifications: z.array(z.object({ name: z.string(), issuer: z.string(), year: z.string() })),
  languages: z.array(z.object({ name: z.string(), level: z.string() })),
  other_sections: z.array(z.object({ title: z.string(), items: z.array(z.string()) })),
  language_issues: z.array(z.object({ quote: z.string(), problem: z.string() })),
});

export const summaryRewriteSchema = z.object({
  changed: z.boolean(),
  rewritten: z.string(),
  reason: z.string(),
});

export const bulletsRewriteSchema = z.object({
  bullets: z.array(z.object({ index: z.number().int(), rewritten: z.string(), reason: z.string() })),
});

export const tailorSchema = z.object({
  summary: z.object({ rewritten: z.string(), reason: z.string() }).nullable(),
  bullets: z.array(
    z.object({ job_index: z.number().int(), bullet_index: z.number().int(), rewritten: z.string(), reason: z.string() }),
  ),
  keywords: z.array(
    z.object({ keyword: z.string(), status: z.enum(["covered", "add_if_true"]), advice: z.string() }),
  ),
});

export type ParsedCv = z.infer<typeof parsedCvSchema>;
