"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { getTemplate, templates } from "@/components/templates/registry";
import type { CvDocument, CvSettings } from "@/lib/cv/schema";
import { loadCloudDraft, saveCloudDraft, saveHistory, type HistorySource } from "@/lib/supabase/cloud";
import { useSession } from "@/lib/supabase/use-session";
import { draftFromUnknown, emptyDraft, hasWork, loadDraft, saveDraft, type Draft } from "./storage";

export type SaveState = "loading" | "saved" | "saving" | "failed";
/** off: not signed in. syncing: talking to the account. synced: the account copy is current. error: could not reach it. */
export type CloudState = "off" | "syncing" | "synced" | "error";

interface BuilderContextValue {
  cv: CvDocument;
  settings: CvSettings;
  step: number;
  saveState: SaveState;
  cloudState: CloudState;
  updateCv: (change: (cv: CvDocument) => CvDocument) => void;
  updateSettings: (change: Partial<CvSettings>) => void;
  setStep: (step: number) => void;
  replaceDraft: (draft: Draft) => void;
}

const BuilderContext = createContext<BuilderContextValue | null>(null);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SAVE_DELAY_MS = 400;
const CLOUD_DELAY_MS = 1500;
/** A CV with a large photo can get big; past this it stays in the browser only. */
const MAX_CLOUD_BYTES = 900_000;

/** Holds the CV being edited and autosaves it to this browser. */
export function BuilderProvider({ children, initial }: { children: ReactNode; initial?: Draft }) {
  const [draft, setDraft] = useState<Draft>(initial ?? emptyDraft);
  const [saveState, setSaveState] = useState<SaveState>(initial ? "saved" : "loading");
  const loaded = useRef(Boolean(initial));
  const preferLocal = useRef(false);
  /** The history row this CV is saved to, so one piece of work stays one row. */
  const historyId = useRef("");
  const historySource = useRef<HistorySource>("builder");

  // The stored draft only exists in the browser, so it is read after hydration.
  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    const stored = loadDraft();
    const query = new URLSearchParams(window.location.search);
    const template = templates.find((item) => item.id === query.get("template"));
    const exampleSlug = query.get("example");

    // Arriving from "Fix my CV": the CV just uploaded wins over any copy saved in the account.
    const from = query.get("from");
    if (from === "fix" || from === "history") {
      preferLocal.current = true;
      const id = query.get("h") ?? "";
      if (UUID.test(id)) historyId.current = id;
      historySource.current = from === "fix" || query.get("src") === "fix" ? "fix" : "builder";
      window.history.replaceState(null, "", window.location.pathname);
    }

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

  // ---- Saving to the signed-in person's account (in addition to this browser) ----
  const { user } = useSession();
  const userId = user?.id ?? null;
  const [cloud, setCloud] = useState<CloudState>("syncing");
  /** The account whose saved copy has been compared with this browser's copy. */
  const [readyUser, setReadyUser] = useState<string | null>(null);
  const draftRef = useRef(draft);
  const reconciling = useRef<string | null>(null);
  const lastPushed = useRef("");

  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);

  // Once per sign-in: compare the account's saved CV with the one in this browser.
  useEffect(() => {
    if (saveState === "loading" || !userId) {
      if (!userId) reconciling.current = null;
      return;
    }
    if (reconciling.current === userId) return;
    reconciling.current = userId;

    void (async () => {
      try {
        setCloud("syncing");
        const raw = await loadCloudDraft();
        if (reconciling.current !== userId) return;
        const local = draftRef.current;
        const remote = raw ? draftFromUnknown(raw) : null;

        if (!remote) {
          if (hasWork(local)) await saveCloudDraft(userId, local);
          lastPushed.current = JSON.stringify(local);
        } else if (JSON.stringify(remote.cv) === JSON.stringify(local.cv)) {
          lastPushed.current = JSON.stringify(local);
        } else {
          const useAccountCopy =
            !preferLocal.current &&
            (!hasWork(local) ||
            window.confirm(
              "Your account already has a saved CV. Press OK to open that one. Press Cancel to keep the CV in this browser and replace the saved one.",
            ));
          if (useAccountCopy) {
            setDraft(remote);
            setSaveState("saving");
            lastPushed.current = JSON.stringify(remote);
          } else {
            await saveCloudDraft(userId, local);
            lastPushed.current = JSON.stringify(local);
          }
        }
        setReadyUser(userId);
        setCloud("synced");
      } catch {
        // Most often the database tables have not been created yet. The CV stays safe in this browser.
        setCloud("error");
      }
    })();
  }, [userId, saveState]);

  // After each local save, send the CV to the account a moment later.
  useEffect(() => {
    if (!userId || readyUser !== userId || saveState !== "saved") return;
    const body = JSON.stringify(draft);
    if (body === lastPushed.current) return;
    if (body.length > MAX_CLOUD_BYTES) {
      const warn = window.setTimeout(() => setCloud("error"), 0);
      return () => window.clearTimeout(warn);
    }
    const timer = window.setTimeout(() => {
      setCloud("syncing");
      saveCloudDraft(userId, draft).then(
        () => {
          lastPushed.current = body;
          setCloud("synced");
        },
        () => setCloud("error"),
      );
    }, CLOUD_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [draft, saveState, userId, readyUser]);

  // Keep a history row for signed-in people. The first state seen after loading is only a baseline,
  // so opening the builder without changing anything does not add a row.
  const lastHistory = useRef<string | null>(null);
  useEffect(() => {
    if (!userId || saveState !== "saved" || !hasWork(draft)) return;
    const body = JSON.stringify(draft);
    if (lastHistory.current === null) {
      lastHistory.current = body;
      return;
    }
    if (body === lastHistory.current) return;
    const timer = window.setTimeout(() => {
      if (!UUID.test(historyId.current)) historyId.current = crypto.randomUUID();
      saveHistory(userId, historyId.current, historySource.current, draft).then(
        () => {
          lastHistory.current = body;
        },
        () => {
          // The history table may not exist yet; the CV itself is still saved.
        },
      );
    }, CLOUD_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [draft, saveState, userId]);

  const cloudState: CloudState = userId ? cloud : "off";

  const change = useCallback((update: (draft: Draft) => Draft) => {
    setDraft(update);
    setSaveState("saving");
  }, []);

  const value = useMemo<BuilderContextValue>(
    () => ({
      ...draft,
      saveState,
      cloudState,
      updateCv: (fn) => change((current) => ({ ...current, cv: fn(current.cv) })),
      updateSettings: (patch) => change((current) => ({ ...current, settings: { ...current.settings, ...patch } })),
      setStep: (step) => change((current) => ({ ...current, step })),
      replaceDraft: (next) => change(() => next),
    }),
    [draft, saveState, cloudState, change],
  );

  return <BuilderContext.Provider value={value}>{children}</BuilderContext.Provider>;
}

export function useBuilder(): BuilderContextValue {
  const value = useContext(BuilderContext);
  if (!value) throw new Error("useBuilder must be used inside BuilderProvider");
  return value;
}
