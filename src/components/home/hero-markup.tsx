"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect } from "react";

const SCORE_BEFORE = 41;
const SCORE_AFTER = 78;

interface Edit {
  before: string;
  /** Text segments; segments wrapped in [] are placeholders the user must fill in. */
  after: string[];
}

const edits: Edit[] = [
  { before: "Responsible for the warehouse team", after: ["Supervised ", "[add number]", " pickers and packers across two shifts"] },
  { before: "Helped with stock checks", after: ["Ran weekly stock checks and traced every discrepancy to its source"] },
  { before: "Good at hitting targets", after: ["Met dispatch targets in ", "[add number]", " of 12 months"] },
];

const STEP = 0.95;
const START = 0.7;

/**
 * The hero illustration: a weak CV being marked up and rewritten.
 * It is the page's one orchestrated motion; with reduced motion it
 * renders the finished state immediately.
 */
export function HeroMarkup() {
  const reduce = useReducedMotion();
  const score = useMotionValue(SCORE_BEFORE);
  const shownScore = useTransform(score, (value) => Math.round(value));

  useEffect(() => {
    if (reduce) {
      score.set(SCORE_AFTER);
      return;
    }
    const controls = animate(score, SCORE_AFTER, {
      delay: START + 0.3,
      duration: STEP * edits.length,
      ease: "easeOut",
    });
    return () => controls.stop();
  }, [reduce, score]);

  const timing = (index: number, offset = 0) =>
    reduce ? { duration: 0 } : { delay: START + index * STEP + offset, duration: 0.45, ease: "easeOut" as const };

  return (
    <figure className="relative mx-auto w-full max-w-[30rem]">
      <div className="light-scope relative rotate-[1.2deg] rounded-[3px] bg-paper p-7 shadow-sheet sm:p-9">
        <div className="flex items-start justify-between gap-4 border-b-2 border-ink pb-4">
          <div>
            <p className="font-display text-2xl font-bold leading-tight">Daniel Reyes</p>
            <p className="text-sm text-ink-soft">Warehouse Supervisor, Derby</p>
          </div>
          <div className="shrink-0 rounded-md border-2 border-ink px-3 py-1.5 text-center leading-none">
            <span className="block text-[0.7rem] font-semibold text-ink-soft">CV score</span>
            <span className="font-display text-2xl font-bold tabular-nums">
              <motion.span>{shownScore}</motion.span>
              <span className="text-sm font-semibold text-ink-soft">/100</span>
            </span>
          </div>
        </div>

        <p className="mt-5 text-sm font-bold">Work experience</p>
        <p className="mt-1 text-sm text-ink-soft">Warehouse Supervisor, Calder Freight, 2021 to present</p>

        <ul className="mt-4 space-y-4 text-[0.92rem] leading-snug">
          {edits.map((edit, index) => (
            <li key={edit.before} className="border-l-2 border-line pl-3">
              <span className="relative inline-block">
                <motion.span
                  initial={{ color: "var(--ink)" }}
                  animate={{ color: "var(--ink-soft)" }}
                  transition={timing(index)}
                >
                  {edit.before}
                </motion.span>
                <motion.span
                  aria-hidden="true"
                  className="absolute left-[-2%] top-[52%] h-[2px] w-[104%] origin-left rounded bg-pen"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={timing(index)}
                />
              </span>
              <motion.span
                className="mt-1 block font-medium text-ok"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={timing(index, 0.35)}
              >
                {edit.after.map((part) =>
                  part.startsWith("[") ? (
                    <mark key={part} className="marker font-semibold text-ink">
                      {part}
                    </mark>
                  ) : (
                    part
                  ),
                )}
              </motion.span>
            </li>
          ))}
        </ul>
      </div>
      <figcaption className="mt-5 text-sm text-ink-soft">
        Illustration with a made-up CV. Build CV never invents numbers. Where one is missing, it marks the gap for you
        to fill.
      </figcaption>
    </figure>
  );
}
