import { cvDocumentSchema, type CvDocument } from "@/lib/cv/schema";

export interface CvExample {
  slug: string;
  /** Role name used in titles, for example "Software developer". */
  role: string;
  /** One or two sentences for the page intro and meta description. */
  intro: string;
  /** What makes a CV for this role work. */
  tips: string[];
  templateId: string;
  cv: CvDocument;
}

type Job = [role: string, company: string, location: string, start: string, end: string, bullets: string[]];
type Study = [qualification: string, institution: string, start: string, end: string, details?: string];

interface ExampleInput {
  slug: string;
  role: string;
  intro: string;
  tips: string[];
  templateId: string;
  name: string;
  headline: string;
  location: string;
  phone: string;
  link?: string;
  summary: string;
  jobs: Job[];
  education: Study[];
  skills: string[];
  certifications?: [name: string, issuer: string, year: string][];
  languages?: [name: string, level: string][];
  custom?: [title: string, items: string[]][];
}

/** Builds a fully validated example from compact input. All people and employers are fictional. */
export function example(input: ExampleInput): CvExample {
  const email = `${input.name.toLowerCase().replace(/[^a-z]+/g, ".")}@example.com`;
  const cv = cvDocumentSchema.parse({
    basics: {
      fullName: input.name,
      headline: input.headline,
      email,
      phone: input.phone,
      location: input.location,
      links: input.link ? [{ label: "LinkedIn", url: input.link }] : [],
    },
    summary: input.summary,
    experience: input.jobs.map(([role, company, location, start, end, bullets], index) => ({
      id: `${input.slug}-job-${index}`,
      role,
      company,
      location,
      start,
      end: end === "Present" ? "" : end,
      current: end === "Present",
      bullets,
    })),
    education: input.education.map(([qualification, institution, start, end, details], index) => ({
      id: `${input.slug}-edu-${index}`,
      qualification,
      institution,
      start,
      end,
      details: details ?? "",
    })),
    skills: input.skills,
    certifications: (input.certifications ?? []).map(([name, issuer, year], index) => ({
      id: `${input.slug}-cert-${index}`,
      name,
      issuer,
      year,
    })),
    languages: (input.languages ?? []).map(([name, level], index) => ({ id: `${input.slug}-lang-${index}`, name, level })),
    custom: (input.custom ?? []).map(([title, items], index) => ({ id: `${input.slug}-custom-${index}`, title, items })),
  });
  return { slug: input.slug, role: input.role, intro: input.intro, tips: input.tips, templateId: input.templateId, cv };
}
