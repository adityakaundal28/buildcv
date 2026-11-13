import { z } from "zod";
import { cvDocumentSchema, cvSettingsSchema, defaultSettings, emptyCv, fitCv, type CvDocument, type CvSettings } from "@/lib/cv/schema";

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
    const json = JSON.parse(raw) as { cv?: CvDocument; settings?: unknown; step?: unknown };
    const result = draftSchema.safeParse(json);
    if (result.success) return result.data;
    // Something was out of range: trim the CV to fit instead of throwing the whole draft away.
    if (json && typeof json === "object" && json.cv && typeof json.cv === "object") {
      const settings = cvSettingsSchema.safeParse(json.settings);
      const salvaged = draftSchema.safeParse({
        cv: fitCv(json.cv),
        settings: settings.success ? settings.data : defaultSettings,
        step: json.step,
      });
      if (salvaged.success) return salvaged.data;
    }
    return emptyDraft();
  } catch {
    return emptyDraft();
  }
}

/** Validates a draft that arrived as already-parsed data (for example from the cloud); null if it is not valid. */
export function draftFromUnknown(value: unknown): Draft | null {
  const result = draftSchema.safeParse(value);
  return result.success ? result.data : null;
}

/** True once the person has typed anything worth keeping. */
export function hasWork(draft: Draft): boolean {
  return Boolean(draft.cv.basics.fullName || draft.cv.experience.length || draft.cv.summary);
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
