import { randomBytes } from "node:crypto";
import { files } from "@/generated/files";

export const PROMPT_VERSION = "v1";

function load(name: string): string {
  return files[`prompts/${PROMPT_VERSION}/${name}.md`].trim();
}

export const prompts = {
  parse: load("parse"),
  rewrite: load("rewrite"),
  tailor: load("tailor"),
};

/**
 * Wraps untrusted text (CV or job advert) in a delimiter the text itself cannot forge:
 * the tag carries a random id, and any look-alike tags inside the text are defused.
 */
export function wrapUntrusted(tag: "cv_document" | "cv_section" | "job_advert", text: string): string {
  const id = randomBytes(8).toString("hex");
  const safe = text.replace(/<(?=\/?\s*(?:cv_document|cv_section|job_advert))/gi, "&lt;");
  return `<${tag} id="${id}">\n${safe}\n</${tag}>`;
}
