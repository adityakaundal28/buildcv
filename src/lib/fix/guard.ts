/**
 * Fact-preservation guard for rewrites. The prompt tells the model not to
 * invent figures; this enforces it. A rewrite is rejected if it contains a
 * number that does not appear in the text it was allowed to draw on.
 */

const NUMBER = /\d+(?:[.,]\d+)*/g;
const PLACEHOLDER = /\[[^\]]{1,40}\]/g;

const WORD_NUMBERS: Record<string, string> = {
  one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10",
  eleven: "11", twelve: "12", fifteen: "15", twenty: "20", thirty: "30", forty: "40", fifty: "50", hundred: "100",
};

function normalise(token: string): string {
  return token.replace(/,/g, "").replace(/\.0+$/, "");
}

export function numbersIn(text: string): Set<string> {
  const found = new Set<string>();
  for (const match of text.matchAll(NUMBER)) found.add(normalise(match[0]));
  // Count spelled-out numbers too, so "eight advisers" in the source permits "8 advisers".
  for (const word of text.toLowerCase().match(/[a-z]+/g) ?? []) {
    const digit = WORD_NUMBERS[word];
    if (digit) found.add(digit);
  }
  return found;
}

/** Numbers that appear in `after` but nowhere in `source`. Placeholders such as [add number] are ignored. */
export function inventedNumbers(after: string, source: string): string[] {
  const allowed = numbersIn(source);
  const invented: string[] = [];
  for (const match of after.replace(PLACEHOLDER, " ").matchAll(NUMBER)) {
    const value = normalise(match[0]);
    if (!allowed.has(value)) invented.push(match[0]);
  }
  return invented;
}

export type GuardResult = { ok: true; after: string } | { ok: false; reason: "empty" | "unchanged" | "invented_number" | "too_long" };

/**
 * Decides whether a proposed rewrite may be shown to the user.
 * `source` is every piece of text the rewrite may legitimately take facts from.
 */
export function guardRewrite(before: string, after: string, source: string, maxLength: number): GuardResult {
  const cleaned = after.replace(/\s+/g, " ").trim();
  if (!cleaned) return { ok: false, reason: "empty" };
  if (cleaned === before.replace(/\s+/g, " ").trim()) return { ok: false, reason: "unchanged" };
  if (cleaned.length > maxLength) return { ok: false, reason: "too_long" };
  if (inventedNumbers(cleaned, source).length > 0) return { ok: false, reason: "invented_number" };
  return { ok: true, after: cleaned };
}
