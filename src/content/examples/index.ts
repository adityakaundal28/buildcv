import { setOne } from "./set-one";
import { setTwo } from "./set-two";
import type { CvExample } from "./types";

export type { CvExample } from "./types";

/** Original example CVs. Every person, employer and figure is fictional. */
export const examples: CvExample[] = [...setOne, ...setTwo];

export function getExample(slug: string): CvExample | undefined {
  return examples.find((item) => item.slug === slug);
}
