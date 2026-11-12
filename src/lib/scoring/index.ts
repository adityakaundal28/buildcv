import type { CvDocument } from "@/lib/cv/schema";
import { actionVerbs, cliches, weakOpeners } from "./words";

/**
 * Transparent CV score. Every point comes from a rule in this file, and
 * every rule produces a plain-language finding the user can read. No AI
 * is involved, so the same CV always gets the same score.
 */

export interface Finding {
  ok: boolean;
  text: string;
}

export interface CategoryScore {
  id: "contact" | "structure" | "profile" | "bullets" | "metrics" | "length" | "consistency";
  label: string;
  score: number;
  max: number;
  findings: Finding[];
}

export interface CvScore {
  total: number;
  categories: CategoryScore[];
}

const PLACEHOLDER = /\[[^\]]{1,40}\]/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HAS_NUMBER = /\d|%|£|\$|€/;

export function wordCount(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

export function allBullets(cv: CvDocument): string[] {
  return cv.experience.flatMap((job) => job.bullets).filter((bullet) => bullet.trim().length > 0);
}

export function startsWithActionVerb(bullet: string): boolean {
  const first = bullet.trim().split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, "") ?? "";
  return actionVerbs.has(first);
}

export function weakOpener(bullet: string): string | undefined {
  const lower = bullet.trim().toLowerCase();
  return weakOpeners.find((opener) => lower.startsWith(opener));
}

export function hasMetric(bullet: string): boolean {
  return HAS_NUMBER.test(bullet.replace(PLACEHOLDER, ""));
}

/** Text of the whole CV, used for length and by the plain-text export. */
export function cvWords(cv: CvDocument): number {
  const parts = [
    cv.summary,
    ...cv.experience.flatMap((job) => [job.role, job.company, ...job.bullets]),
    ...cv.education.flatMap((item) => [item.qualification, item.institution, item.details]),
    ...cv.skills,
    ...cv.certifications.map((cert) => cert.name),
    ...cv.custom.flatMap((section) => section.items),
  ];
  return wordCount(parts.join(" "));
}

class Category {
  private points = 0;
  readonly findings: Finding[] = [];

  constructor(
    private readonly id: CategoryScore["id"],
    private readonly label: string,
    private readonly max: number,
  ) {}

  /** Awards `points` when `ok`, and records which message applies. */
  check(ok: boolean, points: number, pass: string, fail: string): void {
    if (ok) this.points += points;
    this.findings.push({ ok, text: ok ? pass : fail });
  }

  /** Awards a share of `points` in proportion to `ratio` (0 to 1). */
  partial(ratio: number, points: number, ok: boolean, text: string): void {
    this.points += Math.max(0, Math.min(1, ratio)) * points;
    this.findings.push({ ok, text });
  }

  result(): CategoryScore {
    return {
      id: this.id,
      label: this.label,
      score: Math.round(Math.min(this.points, this.max)),
      max: this.max,
      findings: this.findings,
    };
  }
}

function scoreContact(cv: CvDocument): CategoryScore {
  const c = new Category("contact", "Contact details", 10);
  const { fullName, email, phone, location, links } = cv.basics;
  c.check(fullName.trim().length > 1, 2, "Your name is at the top.", "Add your full name.");
  c.check(EMAIL.test(email), 3, "Email address looks valid.", "Add a valid email address so employers can reply.");
  c.check(phone.replace(/\D/g, "").length >= 7, 2, "Phone number is included.", "Add a phone number.");
  c.check(location.trim().length > 1, 2, "Location is included.", "Add your town or city. A full address is not needed.");
  c.check(
    links.length > 0,
    1,
    "You link to a profile or portfolio.",
    "Consider adding a LinkedIn or portfolio link if you have one.",
  );
  return c.result();
}

function scoreStructure(cv: CvDocument): CategoryScore {
  const c = new Category("structure", "Sections", 15);
  c.check(cv.summary.trim().length > 0, 4, "You have a profile section.", "Add a short profile at the top.");
  c.check(cv.experience.length > 0, 5, "Work experience is included.", "Add at least one job, placement or volunteer role.");
  c.check(cv.education.length > 0, 3, "Education is included.", "Add your education.");
  c.check(
    cv.skills.length >= 5,
    3,
    `You list ${cv.skills.length} skills.`,
    `List at least 5 skills (you have ${cv.skills.length}). Application systems search for them.`,
  );
  return c.result();
}

function scoreProfile(cv: CvDocument): CategoryScore {
  const c = new Category("profile", "Profile", 10);
  const summary = cv.summary.trim();
  const words = wordCount(summary);
  if (words === 0) {
    c.check(false, 0, "", "Write 3 or 4 lines that say what you do and what you are good at.");
    return c.result();
  }
  c.check(
    words >= 30 && words <= 90,
    5,
    `Your profile is ${words} words, a good length.`,
    words < 30
      ? `Your profile is ${words} words. Aim for 30 to 90 so it says something specific.`
      : `Your profile is ${words} words. Trim it to under 90 so it gets read.`,
  );
  const lower = summary.toLowerCase();
  const found = cliches.filter((phrase) => lower.includes(phrase));
  c.check(
    found.length === 0,
    3,
    "No empty buzzwords in your profile.",
    `Replace buzzwords with evidence: ${found.map((phrase) => `"${phrase}"`).join(", ")}.`,
  );
  c.check(
    !/\b(i|my|me)\b/i.test(summary),
    2,
    "Your profile avoids “I” and “my”, which is the usual CV style.",
    "CV profiles usually drop “I” and “my”. Start sentences with your job title or a verb.",
  );
  return c.result();
}

function scoreBullets(cv: CvDocument): CategoryScore {
  const c = new Category("bullets", "Bullet points", 25);
  const bullets = allBullets(cv);
  if (cv.experience.length === 0 || bullets.length === 0) {
    c.check(false, 0, "", "Add bullet points under each job saying what you did and what came of it.");
    return c.result();
  }

  const thin = cv.experience.filter((job) => job.bullets.filter((b) => b.trim()).length < 2);
  c.check(
    thin.length === 0,
    6,
    "Every job has at least 2 bullet points.",
    `Add more detail to: ${thin.map((job) => job.role || job.company || "an untitled job").join(", ")}.`,
  );

  const strong = bullets.filter(startsWithActionVerb).length;
  const strongRatio = strong / bullets.length;
  c.partial(
    strongRatio / 0.8,
    9,
    strongRatio >= 0.8,
    `${strong} of ${bullets.length} bullets start with a strong action verb such as “led”, “built” or “reduced”.`,
  );

  const weak = bullets.filter((bullet) => weakOpener(bullet));
  c.partial(
    1 - weak.length / bullets.length,
    6,
    weak.length === 0,
    weak.length === 0
      ? "No bullets open with duty phrases like “responsible for”."
      : `${weak.length} ${weak.length === 1 ? "bullet opens" : "bullets open"} with a duty phrase such as “${weakOpener(weak[0])}”. Say what you did instead.`,
  );

  const badLength = bullets.filter((bullet) => {
    const words = wordCount(bullet);
    return words < 6 || words > 32;
  });
  c.partial(
    1 - badLength.length / bullets.length,
    4,
    badLength.length === 0,
    badLength.length === 0
      ? "Bullets are a readable length."
      : `${badLength.length} ${badLength.length === 1 ? "bullet is" : "bullets are"} very short or very long. Aim for 6 to 32 words each.`,
  );
  return c.result();
}

function scoreMetrics(cv: CvDocument): CategoryScore {
  const c = new Category("metrics", "Numbers and results", 15);
  const bullets = allBullets(cv);
  if (bullets.length === 0) {
    c.check(false, 0, "", "Once you add bullet points, back some of them with numbers.");
    return c.result();
  }
  const withNumbers = bullets.filter(hasMetric).length;
  const ratio = withNumbers / bullets.length;
  c.partial(
    ratio / 0.4,
    15,
    ratio >= 0.4,
    ratio >= 0.4
      ? `${withNumbers} of ${bullets.length} bullets include a number. That is plenty of evidence.`
      : `${withNumbers} of ${bullets.length} bullets include a number. Aim for at least 4 in 10: team size, volume, time saved, money, percentages.`,
  );
  return c.result();
}

function scoreLength(cv: CvDocument): CategoryScore {
  const c = new Category("length", "Length", 10);
  const words = cvWords(cv);
  const ok = words >= 250 && words <= 800;
  const ratio = ok ? 1 : words < 250 ? words / 250 : Math.max(0, 1 - (words - 800) / 600);
  c.partial(
    ratio,
    10,
    ok,
    ok
      ? `About ${words} words, which fits on one or two pages.`
      : words < 250
        ? `About ${words} words. Most CVs need 250 to 800 to show enough evidence.`
        : `About ${words} words. Cut towards 800 so it stays within two pages.`,
  );
  return c.result();
}

function dateStyle(value: string): string {
  return value
    .trim()
    .replace(/[A-Za-z]+/g, (word) => (word.length <= 4 ? "Mon" : "Month"))
    .replace(/\d+/g, (digits) => "9".repeat(digits.length));
}

function scoreConsistency(cv: CvDocument): CategoryScore {
  const c = new Category("consistency", "Consistency", 15);
  if (!cv.summary.trim() && allBullets(cv).length === 0) {
    c.check(false, 0, "", "Nothing to check yet. Add a profile and your work experience first.");
    return c.result();
  }

  const everything = [cv.summary, ...allBullets(cv), ...cv.custom.flatMap((section) => section.items)];
  const placeholders = everything.filter((line) => PLACEHOLDER.test(line)).length;
  c.check(
    placeholders === 0,
    5,
    "No unfilled placeholders.",
    `${placeholders} ${placeholders === 1 ? "line still has" : "lines still have"} a placeholder like [add number]. Fill it in or reword the line.`,
  );

  const dates = cv.experience.flatMap((job) => [job.start, job.current ? "" : job.end]).filter(Boolean);
  const styles = new Set(dates.map(dateStyle));
  c.check(
    styles.size <= 1,
    4,
    "Dates use one format throughout.",
    "Dates are written in different formats. Pick one, such as “Mar 2022”, and use it everywhere.",
  );

  const undated = cv.experience.filter((job) => !job.start || (!job.end && !job.current));
  c.check(
    undated.length === 0,
    3,
    "Every job has start and end dates.",
    `Add dates to: ${undated.map((job) => job.role || job.company || "an untitled job").join(", ")}.`,
  );

  const bullets = allBullets(cv);
  const withStop = bullets.filter((bullet) => /[.!]$/.test(bullet.trim())).length;
  c.check(
    withStop === 0 || withStop === bullets.length,
    3,
    "Bullet punctuation is consistent.",
    "Some bullets end with a full stop and some do not. Choose one style.",
  );
  return c.result();
}

export function scoreCv(cv: CvDocument): CvScore {
  const categories = [
    scoreContact(cv),
    scoreStructure(cv),
    scoreProfile(cv),
    scoreBullets(cv),
    scoreMetrics(cv),
    scoreLength(cv),
    scoreConsistency(cv),
  ];
  return {
    total: categories.reduce((sum, category) => sum + category.score, 0),
    categories,
  };
}
