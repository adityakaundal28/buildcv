import { z } from "zod";
import { cvDocumentSchema, cvSettingsSchema, defaultSettings, emptyCv, type CvDocument, type CvSettings } from "@/lib/cv/schema";

export const DRAFT_KEY = "buildcv:draft:v1";

const draftSchema = z.object({
  cv: cvDocumentSchema,
  settings: cvSettingsSchema,
  step: z.number().int().min(0).max(5).default(0),
});

export interface Draft {
  cv: CvDocument;
  settings: CvSettings;
  step: number;
}

export function emptyDraft(): Draft {
  return { cv: emptyCv(), settings: defaultSettings, step: 0 };
}

/** Parses a stored draft; anything missing, corrupt or out of date yields a fresh draft. */
export function parseDraft(raw: string | null): Draft {
  if (!raw) return emptyDraft();
  try {
    const result = draftSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : emptyDraft();
  } catch {
    return emptyDraft();
  }
}

export function loadDraft(): Draft {
  try {
    return parseDraft(window.localStorage.getItem(DRAFT_KEY));
  } catch {
    return emptyDraft();
  }
}

/** Returns false when the browser refuses to store the draft (private mode, quota). */
export function saveDraft(draft: Draft): boolean {
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

export function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
