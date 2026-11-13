import { cvDocumentSchema, type CvDocument } from "@/lib/cv/schema";
import { startsWithActionVerb, weakOpener } from "@/lib/scoring";

/**
 * Rule-based CV parser. Used when no AI key is configured or the daily AI
 * limit is reached, so Fix my CV still works (less accurately) at no cost.
 * It only ever copies text from the CV into fields; it cannot invent content.
 */

type SectionKey = "summary" | "experience" | "education" | "skills" | "certifications" | "languages" | "contact" | "other";

const HEADINGS: Record<Exclude<SectionKey, "other">, string[]> = {
  summary: ["profile", "summary", "personal statement", "professional summary", "personal profile", "about me", "objective", "career objective", "professional profile", "career summary"],
  experience: ["work experience", "experience", "employment history", "professional experience", "career history", "work history", "employment", "relevant experience"],
  education: ["education", "education and qualifications", "qualifications", "academic background", "education and training", "academic qualifications"],
  skills: ["skills", "key skills", "technical skills", "core skills", "core competencies", "skills and abilities", "areas of expertise"],
  certifications: ["certifications", "certificates", "courses", "training", "licences", "licenses", "professional development", "certifications and training"],
  languages: ["languages"],
  // Recognised so its lines are not swallowed by the section above it; contact details are found by pattern.
  contact: ["contact", "contact details", "personal details", "contact information"],
};

const GRADE = /^(?:\d:\d|first(?: class)?|distinction|merit|pass|predicted .+|grade .+)$/i;

const OTHER_HEADINGS = ["projects", "volunteering", "volunteer experience", "achievements", "awards", "interests", "hobbies", "hobbies and interests", "publications", "additional information", "references", "activities"];

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const PHONE = /(?:\+?\d[\d ()-]{7,}\d)/;
const URL = /\b(?:https?:\/\/)?(?:www\.)?((?:linkedin\.com|github\.com|gitlab\.com|behance\.net)\/[^\s|,;]+|[a-z0-9-]+\.(?:dev|design|io|me|com)\/?[^\s|,;]*)/i;
const BULLET = /^\s*(?:[•●▪■◦·‣○*–-]|o(?=\s))\s+/;
const MONTH = "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?";
const DATE = `(?:(?:${MONTH}\\s+)?\\d{4}|\\d{1,2}[/.]\\d{4})`;
const DATE_RANGE = new RegExp(`(${DATE})\\s*(?:-|–|—|to|until)\\s*(${DATE}|present|current|now|ongoing|to date)`, "i");
const SINGLE_DATE = new RegExp(`\\b(${DATE})\\b`, "i");

/** Looser matches for headings worded differently from the exact titles above ("Educational Qualification", "Academic Details"). */
const LOOSE_HEADINGS: [Exclude<SectionKey, "other">, RegExp][] = [
  ["contact", /^(personal|contact|candidate)\s+(details|information|data|particulars|info)$|^declaration$|^personal$/],
  ["education", /^(educational?|academic|scholastic)\b|^education\b|^qualifications?$/],
  ["experience", /\b(work|professional|employment|career|job|internship)s?\s+(experience|history|record|background)$|^(experience|internships?|work)$/],
  ["summary", /^(career|professional|personal|job)?\s*(objectives?|summary|statement|profile|overview)$|^about\s+me$/],
  ["skills", /^((key|core|technical|professional|computer|soft|it|additional|other|relevant)\s+)?(skills?|competenc(y|ies)|expertise)(\s+(set|summary|profile|and\s+\w+))?$|^technical\s+proficiency$|^strengths?$/],
  ["certifications", /^(certifications?|certificates?|courses?|trainings?|workshops?)(\s+(and|&)\s+\w+)?$|^licen[cs]es?$/],
  ["languages", /^languages?(\s+known)?$/],
];

/** "Date of Birth: ...", "Address: ..." and similar lines belong to personal details, never to the summary. */
const PERSONAL_LABEL = /^(?:permanent |present |current |postal |residential )?(?:address|mobile(?: no\.?| number)?|phone(?: no\.?)?|contact(?: no\.?| number)?|e-?mail(?: id)?|dob|d\.o\.b\.?|date of birth|nationality|marital status|gender|sex|father'?s? name|mother'?s? name|religion|category|caste|location|city|linkedin|passport(?: no\.?)?|languages? known|hobbies|domicile)\s*[:\-–]/i;

const KEYED_LINE = /^[A-Za-z][A-Za-z .'/()-]{1,30}\s*[:\-–]\s*\S/;

function headingKey(line: string): { key: SectionKey; title: string } | undefined {
  const cleaned = line.replace(/[:_*#|]/g, " ").replace(/&/g, "and").replace(/\s+/g, " ").trim();
  if (!cleaned || cleaned.length > 40 || /\d/.test(cleaned)) return undefined;
  const lower = cleaned.toLowerCase();
  for (const [key, names] of Object.entries(HEADINGS) as [Exclude<SectionKey, "other">, string[]][]) {
    if (names.includes(lower)) return { key, title: cleaned };
  }
  if (OTHER_HEADINGS.includes(lower)) return { key: "other", title: titleCase(cleaned) };
  // Looser wording only counts for a short line that stands alone like a heading (no sentence punctuation).
  if (wordCount(cleaned) <= 5 && !/[.!?,]$/.test(line.trim()) && !/^[a-z]/.test(line.trim())) {
    for (const [key, pattern] of LOOSE_HEADINGS) {
      if (pattern.test(lower)) return { key, title: cleaned };
    }
  }
  return undefined;
}

function titleCase(value: string): string {
  return value.toLowerCase().replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}

function stripBullet(line: string): string {
  return line.replace(BULLET, "").trim();
}

function wordCount(line: string): number {
  return line.trim().split(/\s+/).length;
}

interface Entry {
  header: string[];
  bullets: string[];
}

/** Groups a section's lines into entries: a few short header lines followed by description lines. */
function toEntries(lines: string[]): Entry[] {
  const entries: Entry[] = [];
  let current: Entry | undefined;
  const filled = lines.filter((line) => line.trim());
  const shortPlain = (line: string) => wordCount(line) <= 9 && !/[.!?]$/.test(line);

  for (let position = 0; position < filled.length; position++) {
    const raw = filled[position];
    const line = raw.trim();
    const isBullet = BULLET.test(raw);
    const hasDate = DATE_RANGE.test(line);
    // PDFs often drop bullet characters, so a short line is only a heading line when it sits at the
    // top of an entry: before any description, or directly above a line carrying the dates.
    const describesWork = startsWithActionVerb(line) || weakOpener(line) !== undefined;
    const datedSoon = filled.slice(position + 1, position + 3).some((next, offset, upcoming) => {
      const between = upcoming.slice(0, offset);
      return DATE_RANGE.test(next) && between.every((item) => shortPlain(item.trim()) && !BULLET.test(item));
    });
    const headerLimit = current?.header.some((item) => DATE_RANGE.test(item)) ? 2 : 3;
    const entryOpen = !current || (current.bullets.length === 0 && current.header.length < headerLimit);
    const looksLikeHeader = !isBullet && (hasDate || (shortPlain(line) && !describesWork && (entryOpen || datedSoon)));

    if (isBullet) {
      current ??= { header: [], bullets: [] };
      if (!entries.includes(current)) entries.push(current);
      current.bullets.push(stripBullet(raw));
    } else if (looksLikeHeader) {
      const datedAlready = current?.header.some((item) => DATE_RANGE.test(item)) ?? false;
      const anyDate = (item: string) => DATE_RANGE.test(item) || SINGLE_DATE.test(item);
      const secondDated = !datedAlready && anyDate(line) && (current?.header.some(anyDate) ?? false);
      if (!current || current.bullets.length > 0 || current.header.length >= 3 || (datedAlready && datedSoon) || secondDated) {
        current = { header: [], bullets: [] };
        entries.push(current);
      }
      current.header.push(line);
    } else if (current && current.bullets.length > 0 && /^[a-z(]/.test(line)) {
      // A wrapped continuation of the previous bullet.
      current.bullets[current.bullets.length - 1] += ` ${line}`;
    } else {
      current ??= { header: [], bullets: [] };
      if (!entries.includes(current)) entries.push(current);
      current.bullets.push(line);
    }
  }
  return entries;
}

function splitHeader(header: string[]): { parts: string[]; start: string; end: string; current: boolean } {
  let start = "";
  let end = "";
  let current = false;
  const parts: string[] = [];
  for (const line of header) {
    let rest = line;
    const range = DATE_RANGE.exec(rest);
    if (range) {
      start ||= range[1];
      if (/present|current|now|ongoing|to date/i.test(range[2])) current = true;
      else end ||= range[2];
      rest = rest.replace(range[0], " ");
    } else if (!start && !end) {
      const single = SINGLE_DATE.exec(rest);
      if (single && wordCount(rest) <= 9) {
        end = single[1];
        rest = rest.replace(single[0], " ");
      }
    }
    rest
      .split(/\s+[|•·–—]\s+|\s+-\s+|\s+at\s+|,\s+|\t+/)
      .map((part) => part.replace(/\s+/g, " ").replace(/^[\s,|()–—-]+|[\s,|()–—-]+$/g, ""))
      .filter(Boolean)
      .forEach((part) => parts.push(part));
  }
  return { parts, start, end, current };
}

function splitList(lines: string[]): string[] {
  return lines
    .flatMap((line) => stripBullet(line).replace(/^[^:]{1,25}:\s*/, "").split(/[,;|•·]|\s{2,}/))
    .map((item) => item.trim().replace(/\.$/, ""))
    .filter((item) => item.length > 1 && item.length <= 60);
}

export function heuristicParse(text: string): CvDocument {
  const lines = text.split("\n").map((line) => line.replace(/\s+$/, ""));

  const sections: { key: SectionKey; title: string; lines: string[] }[] = [];
  const intro: string[] = [];
  let active: (typeof sections)[number] | undefined;
  for (const line of lines) {
    const heading = headingKey(line);
    if (heading) {
      active = { ...heading, lines: [] };
      sections.push(active);
    } else if (active) {
      active.lines.push(line);
    } else {
      intro.push(line);
    }
  }
  const section = (key: SectionKey) => sections.filter((item) => item.key === key).flatMap((item) => item.lines);

  // ---- contact block (everything before the first heading) ----
  const introText = intro.join("\n");
  const email = EMAIL.exec(text)?.[0] ?? "";
  const phone = (PHONE.exec(introText)?.[0] ?? PHONE.exec(text)?.[0] ?? "").trim();
  const links = [...text.matchAll(new RegExp(URL.source, "gi"))]
    .map((match) => match[0].replace(/[.,)]+$/, ""))
    .filter((url) => !url.includes("@") && !email.endsWith(url))
    .slice(0, 4)
    .map((url) => ({
      label: /linkedin/i.test(url) ? "LinkedIn" : /github/i.test(url) ? "GitHub" : "Website",
      url,
    }));

  // A "Personal Profile" made of "Label: value" lines is personal details, not a summary.
  const summaryBlocks = sections
    .filter((item) => item.key === "summary")
    .map((item) => item.lines.map((line) => stripBullet(line)).filter(Boolean));
  const isDetails = (block: string[]) =>
    block.length > 0 && block.filter((line) => PERSONAL_LABEL.test(line)).length >= Math.ceil(block.length / 2);
  const rawSummary = summaryBlocks.filter((block) => !isDetails(block)).flat();
  const detailsFromSummary = summaryBlocks.filter(isDetails).flat();
  const personalLines = [
    ...intro.map((line) => line.trim()).filter((line) => PERSONAL_LABEL.test(line)),
    ...section("contact").map((line) => stripBullet(line)).filter(Boolean),
    ...detailsFromSummary,
  ];
  const personalValue = (label: RegExp) => {
    const line = personalLines.find((item) => label.test(item));
    return line ? line.replace(/^[^:\-–]*[:\-–]\s*/, "").trim() : "";
  };
  const location = personalValue(/^(?:permanent |present |current |postal |residential )?(?:address|location|city)\s*[:\-–]/i);

  const plainIntro = intro
    .map((line) => line.trim())
    .filter((line) => line && !EMAIL.test(line) && !PHONE.test(line) && !URL.test(line) && !PERSONAL_LABEL.test(line));
  const fullName = plainIntro.find((line) => wordCount(line) <= 5 && !/\d/.test(line)) ?? "";
  const afterName = plainIntro.slice(plainIntro.indexOf(fullName) + 1);
  const headline = afterName.find((line) => wordCount(line) <= 8 && !/[.!?]$/.test(line)) ?? "";
  const leftover = afterName.filter((line) => line !== headline && wordCount(line) > 8);

  // ---- sections ----
  const summaryLines = rawSummary;
  const summary = (summaryLines.length ? summaryLines : leftover).join(" ");

  const experience = toEntries(section("experience")).map((entry, index) => {
    const { parts, start, end, current } = splitHeader(entry.header);
    return {
      id: `job-${index + 1}`,
      role: parts[0] ?? "",
      company: parts[1] ?? "",
      location: parts[2] ?? "",
      start,
      end,
      current,
      bullets: entry.bullets.slice(0, 12),
    };
  });

  const education = toEntries(section("education")).map((entry, index) => {
    const { parts: rawParts, start, end } = splitHeader(entry.header);
    // "BSc Mathematics, 2:1" is one qualification, not a qualification and an institution.
    const parts = rawParts.length > 1 && GRADE.test(rawParts[1]) ? [`${rawParts[0]}, ${rawParts[1]}`, ...rawParts.slice(2)] : rawParts;
    return {
      id: `edu-${index + 1}`,
      qualification: parts[0] ?? entry.bullets[0] ?? "",
      institution: parts[1] ?? "",
      location: "",
      start,
      end,
      details: (parts[0] ? entry.bullets : entry.bullets.slice(1)).join(" "),
    };
  });

  const certifications = section("certifications")
    .map((line) => stripBullet(line))
    .filter(Boolean)
    .map((line, index) => {
      const year = /\b(19|20)\d{2}\b/.exec(line)?.[0] ?? "";
      const name = line.replace(year, "").replace(/[\s,()–-]+$/, "").trim();
      return { id: `cert-${index + 1}`, name, issuer: "", year };
    });

  const knownLanguages = personalValue(/^languages? known\s*[:\-–]/i);
  const languageLines = [...section("languages"), ...(knownLanguages ? [knownLanguages] : [])];
  const languages = splitList(languageLines).map((item, index) => {
    const match = /^(.+?)\s*(?:\(([^)]+)\)|[-–:]\s*(.+))?$/.exec(item);
    return { id: `lang-${index + 1}`, name: match?.[1]?.trim() ?? item, level: (match?.[2] ?? match?.[3] ?? "").trim() };
  });

  const personalDetails = personalLines
    .filter((line) => KEYED_LINE.test(line))
    .filter((line) => !/^(?:permanent |present |current |postal |residential )?(?:address|mobile|phone|contact|e-?mail|location|city|linkedin|languages? known)/i.test(line));

  const custom = [
    ...(personalDetails.length ? [{ id: "custom-personal", title: "Personal details", items: personalDetails.slice(0, 12) }] : []),
    ...sections
    .filter((item) => item.key === "other" && !/^references$/i.test(item.title))
    .map((item, index) => ({
      id: `custom-${index + 1}`,
      title: item.title,
      items: item.lines.map((line) => stripBullet(line)).filter(Boolean).slice(0, 12),
    }))
    .filter((item) => item.items.length > 0),
  ];

  return clampCv({
    basics: { fullName, headline, email, phone, location, links },
    summary,
    experience,
    education,
    skills: [...new Set(splitList(section("skills")))],
    certifications,
    languages,
    custom,
  });
}

const clip = (value: string, max: number) => value.trim().slice(0, max);

/**
 * Forces loosely shaped CV data (from this parser or from the AI) into the
 * app's schema limits by trimming, then validates it.
 */
export function clampCv(input: {
  basics: { fullName: string; headline: string; email: string; phone: string; location: string; links: { label: string; url: string }[] };
  summary: string;
  experience: { id: string; role: string; company: string; location: string; start: string; end: string; current: boolean; bullets: string[] }[];
  education: { id: string; qualification: string; institution: string; location: string; start: string; end: string; details: string }[];
  skills: string[];
  certifications: { id: string; name: string; issuer: string; year: string }[];
  languages: { id: string; name: string; level: string }[];
  custom: { id: string; title: string; items: string[] }[];
}): CvDocument {
  return cvDocumentSchema.parse({
    basics: {
      fullName: clip(input.basics.fullName, 120),
      headline: clip(input.basics.headline, 120),
      email: clip(input.basics.email, 200),
      phone: clip(input.basics.phone, 40),
      location: clip(input.basics.location, 120),
      links: input.basics.links
        .filter((link) => link.url.trim())
        .slice(0, 6)
        .map((link) => ({ label: clip(link.label || "Link", 40), url: clip(link.url, 300) })),
    },
    summary: clip(input.summary, 1500),
    experience: input.experience.slice(0, 20).map((job) => ({
      ...job,
      role: clip(job.role, 120),
      company: clip(job.company, 120),
      location: clip(job.location, 120),
      start: clip(job.start, 30),
      end: clip(job.end, 30),
      bullets: job.bullets.map((bullet) => clip(bullet, 500)).filter(Boolean).slice(0, 12),
    })),
    education: input.education.slice(0, 10).map((item) => ({
      ...item,
      qualification: clip(item.qualification, 160),
      institution: clip(item.institution, 160),
      location: clip(item.location, 120),
      start: clip(item.start, 30),
      end: clip(item.end, 30),
      details: clip(item.details, 600),
    })),
    skills: input.skills.map((skill) => clip(skill, 60)).filter(Boolean).slice(0, 40),
    certifications: input.certifications
      .filter((cert) => cert.name.trim())
      .slice(0, 15)
      .map((cert) => ({ ...cert, name: clip(cert.name, 160), issuer: clip(cert.issuer, 160), year: clip(cert.year, 10) })),
    languages: input.languages
      .filter((lang) => lang.name.trim())
      .slice(0, 10)
      .map((lang) => ({ ...lang, name: clip(lang.name, 60), level: clip(lang.level, 60) })),
    custom: input.custom
      .filter((section) => section.title.trim())
      .slice(0, 6)
      .map((section) => ({
        ...section,
        title: clip(section.title, 60),
        items: section.items.map((item) => clip(item, 500)).filter(Boolean).slice(0, 12),
      })),
  });
}
