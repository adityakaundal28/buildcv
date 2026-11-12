/** Verbs that open a bullet with a clear action. Matched on the first word, lower-cased. */
export const actionVerbs = new Set(
  `achieved administered advised analysed analyzed arranged assessed audited automated balanced built chaired coached
  collaborated completed conducted configured consolidated coordinated created cut delivered designed developed directed
  drove earned edited eliminated established evaluated exceeded expanded facilitated forecast generated grew guided handled
  identified implemented improved increased initiated installed introduced investigated launched led maintained managed
  mentored met migrated monitored negotiated operated optimised optimized organised organized oversaw performed planned
  prepared presented processed produced programmed promoted raised ran recruited redesigned reduced refactored reported
  researched resolved restructured reviewed saved scheduled secured served set shipped simplified sold solved streamlined
  supervised supported taught tested traced trained translated tripled doubled updated upgraded won wrote
  answered assembled booked cared checked cleaned closed coded collected cooked counted covered dispatched drove
  fixed inspected loaded made moved opened ordered packed picked placed recorded repaired restocked
  shipped sorted stocked took unloaded visited`
    .split(/\s+/)
    .filter(Boolean),
);

/** Openers that describe a duty rather than something done. */
export const weakOpeners = [
  "responsible for",
  "duties included",
  "duties include",
  "helped",
  "helping",
  "worked on",
  "worked with",
  "working on",
  "assisted with",
  "assisted in",
  "tasked with",
  "in charge of",
  "involved in",
  "participated in",
  "good at",
];

/** Phrases that claim a quality without showing it. */
export const cliches = [
  "hard-working",
  "hardworking",
  "team player",
  "results-driven",
  "results driven",
  "detail-oriented",
  "detail oriented",
  "go-getter",
  "self-starter",
  "think outside the box",
  "dynamic individual",
  "passionate",
  "highly motivated",
  "proven track record",
  "excellent communication skills",
];
