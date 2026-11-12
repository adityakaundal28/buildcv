import type { CvDocument } from "@/lib/cv/schema";
import { renderCvText } from "@/lib/export/text";

/**
 * Keyword gap analysis between a job advert and a CV. Deterministic and
 * free to run; the AI step (when available) only explains and acts on it.
 */

const STOP = new Set(
  `a about above across after all also am an and any are as at be been being both but by can could do does doing done
  each either etc every for from further get has have having he her here him his how i if in into is it its just
  more most must my need new no nor not of on once only or other our out over own per same she should so some such
  than that the their them then there these they this those through to too under until up us very was we were what
  when where which while who whom why will with within without would you your
  job role position candidate candidates applicant applicants company team teams work working experience experienced
  including include includes required requirement requirements responsibilities responsibility ability able strong
  excellent good great looking join opportunity ideal successful skills skill knowledge understanding essential
  desirable preferred plus bonus years year day days week weeks month months hours salary benefits holiday pension
  apply application please well within across ensure ensuring using use used based level high highly ideally
  environment business role's want like help make part time full provide providing support supporting`
    .split(/\s+/)
    .filter(Boolean),
);

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[’']s\b/g, "")
    .match(/[a-z][a-z0-9+#.-]*[a-z0-9+#]|[a-z]/g) ?? [];
}

function stem(word: string): string {
  if (word.length <= 4) return word;
  return word.replace(/(?:ies)$/, "y").replace(/(?:ing|ed|es|s)$/, "");
}

export interface KeywordGap {
  /** Keywords from the advert, most frequent first. */
  keywords: string[];
  matched: string[];
  missing: string[];
  /** Share of advert keywords found in the CV, 0 to 100. */
  coverage: number;
}

const MAX_KEYWORDS = 24;

export function extractKeywords(jobAdvert: string): string[] {
  const words = tokens(jobAdvert);
  const counts = new Map<string, number>();
  const bump = (term: string, weight: number) => counts.set(term, (counts.get(term) ?? 0) + weight);

  words.forEach((word, index) => {
    const meaningful = word.length > 2 && !STOP.has(word);
    if (meaningful) bump(word, 1);
    const next = words[index + 1];
    if (meaningful && next && next.length > 2 && !STOP.has(next)) bump(`${word} ${next}`, 1.6);
  });

  const byWeight = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  // Terms the advert repeats come first; short adverts are topped up with longer single-use words.
  const repeated = byWeight.filter(([term, count]) => (term.includes(" ") ? count >= 3.2 : count >= 2));
  const once = byWeight.filter(([term, count]) => !term.includes(" ") && count < 2 && term.length >= 6);
  const ranked = [...repeated, ...once.slice(0, Math.max(0, 12 - repeated.length))].map(([term]) => term);

  // Drop single words already covered by a kept phrase ("stock" when "stock control" is kept).
  const kept: string[] = [];
  for (const term of ranked) {
    if (kept.length >= MAX_KEYWORDS) break;
    const insidePhrase = !term.includes(" ") && kept.some((other) => other.split(" ").includes(term));
    if (!insidePhrase) kept.push(term);
  }
  return kept;
}

export function keywordGap(cv: CvDocument, jobAdvert: string): KeywordGap {
  const keywords = extractKeywords(jobAdvert);
  const cvStems = new Set(tokens(renderCvText(cv)).map(stem));
  const present = (term: string) => term.split(" ").every((word) => cvStems.has(stem(word)));
  const matched = keywords.filter(present);
  const missing = keywords.filter((term) => !present(term));
  return {
    keywords,
    matched,
    missing,
    coverage: keywords.length === 0 ? 0 : Math.round((matched.length / keywords.length) * 100),
  };
}
