"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { getTemplate, templates } from "@/components/templates/registry";
import type { CvDocument, CvSettings } from "@/lib/cv/schema";
import { emptyDraft, loadDraft, saveDraft, type Draft } from "./storage";

export type SaveState = "loading" | "saved" | "saving" | "failed";

interface BuilderContextValue {
  cv: CvDocument;
  settings: CvSettings;
  step: number;
  saveState: SaveState;
  updateCv: (change: (cv: CvDocument) => CvDocument) => void;
  updateSettings: (change: Partial<CvSettings>) => void;
  setStep: (step: number) => void;
  replaceDraft: (draft: Draft) => void;
}

const BuilderContext = createContext<BuilderContextValue | null>(null);

const SAVE_DELAY_MS = 400;

/** Holds the CV being edited and autosaves it to this browser. */
export function BuilderProvider({ children, initial }: { children: ReactNode; initial?: Draft }) {
  const [draft, setDraft] = useState<Draft>(initial ?? emptyDraft);
  const [saveState, setSaveState] = useState<SaveState>(initial ? "saved" : "loading");
  const loaded = useRef(Boolean(initial));

  // The stored draft only exists in the browser, so it is read after hydration.
  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    const stored = loadDraft();
    const query = new URLSearchParams(window.location.search);
    const template = templates.find((item) => item.id === query.get("template"));
    const exampleSlug = query.get("example");

    const start = (draft: Draft, changed: boolean) => {
      setDraft(draft);
      setSaveState(changed ? "saving" : "saved");
      // Drop the query so a reload does not apply it a second time.
      if (changed) window.history.replaceState(null, "", window.location.pathname);
    };

    if (exampleSlug) {
      void import("@/content/examples").then(({ getExample }) => {
        const example = getExample(exampleSlug);
        const hasWork = Boolean(stored.cv.basics.fullName || stored.cv.experience.length || stored.cv.summary);
        const replace =
          example &&
          (!hasWork || window.confirm("Replace the CV you are working on with this example? This cannot be undone."));
        if (!example || !replace) return start(stored, false);
        const chosen = getTemplate(example.templateId);
        start(
          {
            cv: example.cv,
            settings: { ...stored.settings, templateId: chosen.id, accent: chosen.defaultAccent },
            step: 1,
          },
          true,
        );
      });
      return;
    }

    if (template) {
      start({ ...stored, settings: { ...stored.settings, templateId: template.id, accent: template.defaultAccent } }, true);
    } else {
      start(stored, false);
    }
  }, []);

  useEffect(() => {
    if (saveState !== "saving") return;
    const timer = window.setTimeout(() => setSaveState(saveDraft(draft) ? "saved" : "failed"), SAVE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [draft, saveState]);

  const change = useCallback((update: (draft: Draft) => Draft) => {
    setDraft(update);
    setSaveState("saving");
  }, []);

  const value = useMemo<BuilderContextValue>(
    () => ({
      ...draft,
      saveState,
      updateCv: (fn) => change((current) => ({ ...current, cv: fn(current.cv) })),
      updateSettings: (patch) => change((current) => ({ ...current, settings: { ...current.settings, ...patch } })),
      setStep: (step) => change((current) => ({ ...current, step })),
      replaceDraft: (next) => change(() => next),
    }),
    [draft, saveState, change],
  );

  return <BuilderContext.Provider value={value}>{children}</BuilderContext.Provider>;
}

export function useBuilder(): BuilderContextValue {
  const value = useContext(BuilderContext);
  if (!value) throw new Error("useBuilder must be used inside BuilderProvider");
  return value;
}
