import type { CvDocument } from "@/lib/cv/schema";
import { hasMetric, startsWithActionVerb } from "@/lib/scoring";
import { cliches } from "@/lib/scoring/words";
import { changeId, type Change } from "./changes";

/**
 * Rule-based rewrite used when AI is not available. It makes a small set of
 * safe, mechanical edits: swaps duty phrases for action verbs and flags where
 * a number would help. It never adds facts.
 */

const OPENERS: [RegExp, string][] = [
  [/^(?:i\s+(?:was|am)\s+)?responsible for\s+/i, "Managed "],
  [/^(?:my\s+)?duties included?\s+/i, "Handled "],
  [/^(?:i\s+)?(?:helped|assisted)\s+(?:with|in|to)?\s*/i, "Supported "],
  [/^(?:i\s+)?work(?:ed|ing) on\s+/i, "Delivered "],
  [/^(?:i\s+)?work(?:ed|ing) with\s+/i, "Collaborated with "],
  [/^(?:i\s+was\s+)?tasked with\s+/i, "Handled "],
  [/^(?:i\s+was\s+)?in charge of\s+/i, "Led "],
  [/^(?:i\s+was\s+)?involved in\s+/i, "Contributed to "],
  [/^(?:i\s+)?participated in\s+/i, "Took part in "],
];

/** "-ing" forms that often follow a duty phrase, with the past tense that replaces the whole opener. */
const GERUNDS: Record<string, string> = {
  managing: "Managed", leading: "Led", handling: "Handled", running: "Ran", training: "Trained", serving: "Served",
  processing: "Processed", organising: "Organised", organizing: "Organized", maintaining: "Maintained",
  supporting: "Supported", answering: "Answered", preparing: "Prepared", developing: "Developed",
  creating: "Created", building: "Built", delivering: "Delivered", planning: "Planned", writing: "Wrote",
  selling: "Sold", supervising: "Supervised", coordinating: "Coordinated", monitoring: "Monitored",
  ensuring: "Ensured", providing: "Provided", dealing: "Dealt", taking: "Took", making: "Made",
  updating: "Updated", checking: "Checked", ordering: "Ordered", cleaning: "Cleaned", teaching: "Taught",
  designing: "Designed", testing: "Tested", analysing: "Analysed", analyzing: "Analyzed", reporting: "Reported",
};

function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function rewriteBulletBasic(bullet: string): { after: string; reason: string } | undefined {
  const text = bullet.trim();
  for (const [pattern, verb] of OPENERS) {
    const match = pattern.exec(text);
    if (!match) continue;
    const rest = text.slice(match[0].length);
    const firstWord = rest.split(/\s+/)[0]?.toLowerCase() ?? "";
    const gerund = GERUNDS[firstWord];
    const after = gerund ? `${gerund}${rest.slice(firstWord.length)}` : `${verb}${rest}`;
    return { after, reason: "Opens with what you did instead of a duty phrase." };
  }
  if (/^i\s+/i.test(text)) {
    const after = capitalise(text.replace(/^i\s+/i, ""));
    return { after, reason: "CV bullets usually drop “I”." };
  }
  return undefined;
}

export function basicRewrite(cv: CvDocument): { changes: Change[]; notes: string[] } {
  const changes: Change[] = [];
  let weakStarts = 0;
  let noNumbers = 0;

  for (const job of cv.experience) {
    job.bullets.forEach((bullet, index) => {
      if (!bullet.trim()) return;
      const rewritten = rewriteBulletBasic(bullet);
      if (rewritten && rewritten.after !== bullet) {
        const target = { kind: "bullet" as const, jobId: job.id, index };
        changes.push({ id: changeId(target), target, before: bullet, after: rewritten.after, reason: rewritten.reason });
      } else if (!startsWithActionVerb(bullet)) {
        weakStarts += 1;
      }
      if (!hasMetric(bullet)) noNumbers += 1;
    });
  }

  const notes: string[] = [];
  if (weakStarts > 0) {
    notes.push(`${weakStarts} more ${weakStarts === 1 ? "bullet does" : "bullets do"} not start with an action verb. Try opening with words like led, built, reduced or trained.`);
  }
  if (noNumbers > 0) {
    notes.push(`${noNumbers} ${noNumbers === 1 ? "bullet has" : "bullets have"} no number. Where you can, add team size, volume, time saved or a percentage.`);
  }
  const lower = cv.summary.toLowerCase();
  const found = cliches.filter((phrase) => lower.includes(phrase));
  if (found.length > 0) {
    notes.push(`Your profile uses ${found.map((phrase) => `“${phrase}”`).join(", ")}. Replace with something specific you have done.`);
  }
  return { changes, notes };
}
