import { z } from "zod";
import type { CvDocument } from "@/lib/cv/schema";

/**
 * A proposed edit to a CV. Only the profile and individual bullets can be
 * targeted, so employers, titles and dates are structurally out of reach.
 */

export const changeTargetSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("summary") }),
  z.object({ kind: z.literal("bullet"), jobId: z.string().max(40), index: z.number().int().min(0).max(11) }),
]);

export const changeSchema = z.object({
  id: z.string().max(80),
  target: changeTargetSchema,
  before: z.string().max(1500),
  after: z.string().max(1500),
  reason: z.string().max(200),
});

export type ChangeTarget = z.infer<typeof changeTargetSchema>;
export type Change = z.infer<typeof changeSchema>;

export function changeId(target: ChangeTarget): string {
  return target.kind === "summary" ? "summary" : `bullet:${target.jobId}:${target.index}`;
}

export function currentText(cv: CvDocument, target: ChangeTarget): string | undefined {
  if (target.kind === "summary") return cv.summary;
  return cv.experience.find((job) => job.id === target.jobId)?.bullets[target.index];
}

export function changeLabel(cv: CvDocument, target: ChangeTarget): string {
  if (target.kind === "summary") return "Profile";
  const job = cv.experience.find((item) => item.id === target.jobId);
  return [job?.role, job?.company].filter(Boolean).join(", ") || "Work experience";
}

/**
 * Returns a copy of the CV with the given changes applied. A change is skipped
 * if the text it was written against is no longer there.
 */
export function applyChanges(cv: CvDocument, changes: Change[]): CvDocument {
  let next = cv;
  for (const change of changes) {
    if (currentText(next, change.target) !== change.before) continue;
    const { target } = change;
    if (target.kind === "summary") {
      next = { ...next, summary: change.after };
    } else {
      next = {
        ...next,
        experience: next.experience.map((job) =>
          job.id === target.jobId
            ? { ...job, bullets: job.bullets.map((bullet, index) => (index === target.index ? change.after : bullet)) }
            : job,
        ),
      };
    }
  }
  return next;
}
