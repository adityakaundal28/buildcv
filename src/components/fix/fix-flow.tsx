"use client";

import { Check, CircleAlert, Eye, Pencil, Upload, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ScorePanel } from "@/components/builder/score-panel";
import { DesignControls } from "@/components/builder/design-controls";
import { CvPreview } from "@/components/templates/cv-preview";
import { Button } from "@/components/ui/button";
import { TextAreaField } from "@/components/ui/field";
import { loadDraft, saveDraft } from "@/lib/builder/storage";
import { saveHistory } from "@/lib/supabase/cloud";
import { useSession } from "@/lib/supabase/use-session";
import { defaultSettings, fitCv, type CvDocument, type CvSettings } from "@/lib/cv/schema";
import { applyChanges, currentText, type Change } from "@/lib/fix/changes";
import type { KeywordGap } from "@/lib/fix/keywords";
import { scoreCv, type Finding } from "@/lib/scoring";
import { ChangeList, type Decision } from "./change-list";
import { DownloadMenu } from "./download-menu";
import { EditHint } from "./edit-hint";
import { UploadDrop } from "./upload-drop";

interface ParseResponse {
  cv: CvDocument;
  mode: "ai" | "basic";
  fileChecks: Finding[];
  languageIssues: { quote: string; problem: string }[];
  notices: string[];
  filename: string;
}

interface TailorResponse {
  mode: "ai" | "basic";
  gap: KeywordGap;
  changes: Change[];
  advice: { keyword: string; status: "covered" | "add_if_true"; advice: string }[];
  notices: string[];
}

type RewriteEvent =
  | { type: "status"; message: string }
  | { type: "change"; change: Change }
  | { type: "note"; message: string }
  | { type: "done"; mode: "ai" | "basic"; proposed: number; rejected: number }
  | { type: "error"; message: string };

const NETWORK_ERROR = "No connection to the server. Check your internet and try again.";

/** Sends the file with upload progress, which fetch cannot report. */
function uploadCvOnce(file: File, onProgress: (percent: number) => void): Promise<ParseResponse> {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append("file", file);
    const request = new XMLHttpRequest();
    request.open("POST", "/api/fix/parse");
    request.responseType = "json";
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    request.onload = () => {
      const body = request.response as (ParseResponse & { error?: string }) | null;
      if (request.status >= 200 && request.status < 300 && body) resolve(body);
      else if (body?.error) reject(new Error(body.error));
      else if (request.status === 413)
        reject(new Error("That file is too large for the server. Export a smaller PDF (under 4 MB) and try again."));
      else if (request.status === 502 || request.status === 504)
        reject(new UploadRetryable("The server took too long to read that file."));
      else reject(new Error("Something went wrong while reading that file. Try again in a moment."));
    };
    request.onerror = () => reject(new UploadRetryable(NETWORK_ERROR));
    request.ontimeout = () => reject(new UploadRetryable("The server took too long to answer. Try again."));
    request.timeout = 120_000;
    request.send(form);
  });
}

/** A failure that is worth one automatic retry (dropped connection, gateway timeout). */
class UploadRetryable extends Error {}

async function uploadCv(file: File, onProgress: (percent: number) => void): Promise<ParseResponse> {
  try {
    return await uploadCvOnce(file, onProgress);
  } catch (error) {
    if (!(error instanceof UploadRetryable)) throw error;
    // The server may have been cold-starting; one more try usually succeeds.
    return uploadCvOnce(file, onProgress);
  }
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="mb-3 text-2xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

function Notices({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="mt-3 space-y-2">
      {items.map((item) => (
        <li key={item} className="rounded-lg border-l-4 border-marker-deep bg-paper px-4 py-3 text-[0.95rem]">
          {item}
        </li>
      ))}
    </ul>
  );
}

export function FixFlow() {
  const router = useRouter();
  const { user } = useSession();
  const [upload, setUpload] = useState<{ busy: boolean; progress: number | null; error: string }>({
    busy: false,
    progress: null,
    error: "",
  });
  const [parsed, setParsed] = useState<ParseResponse | null>(null);
  const [cv, setCv] = useState<CvDocument | null>(null);
  const [settings, setSettings] = useState<CvSettings>(defaultSettings);
  const [changes, setChanges] = useState<Change[]>([]);
  const [tailorChanges, setTailorChanges] = useState<Change[]>([]);
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [rewrite, setRewrite] = useState<{
    state: "idle" | "running" | "done";
    status: string;
    notes: string[];
    error: string;
  }>({
    state: "idle",
    status: "",
    notes: [],
    error: "",
  });
  const [jobAdvert, setJobAdvert] = useState("");
  const [tailor, setTailor] = useState<{ busy: boolean; error: string; result: TailorResponse | null }>({
    busy: false,
    error: "",
    result: null,
  });
  const resultTop = useRef<HTMLDivElement>(null);
  // On phones the preview is hidden until asked for, then covers the screen.
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    if (!previewOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [previewOpen]);

  const initialScore = useMemo(() => (parsed ? scoreCv(parsed.cv) : null), [parsed]);
  const score = useMemo(() => (cv ? scoreCv(cv) : null), [cv]);

  async function handleFile(file: File) {
    setUpload({ busy: true, progress: 0, error: "" });
    try {
      const result = await uploadCv(file, (progress) => setUpload((state) => ({ ...state, progress })));
      setParsed(result);
      setCv(result.cv);
      setChanges([]);
      setTailorChanges([]);
      setDecisions({});
      setRewrite({ state: "idle", status: "", notes: [], error: "" });
      setTailor({ busy: false, error: "", result: null });
      setUpload({ busy: false, progress: null, error: "" });
      requestAnimationFrame(() => resultTop.current?.scrollIntoView({ block: "start" }));
    } catch (error) {
      setUpload({ busy: false, progress: null, error: (error as Error).message });
    }
  }

  function startOver() {
    setParsed(null);
    setCv(null);
    setUpload({ busy: false, progress: null, error: "" });
  }

  /** Applies or reverses one change on the working CV and records the decision. */
  function decide(change: Change, decision: Decision) {
    if (!cv) return;
    const previous = decisions[change.id] ?? "pending";
    let next = cv;
    if (decision === "accepted" && previous !== "accepted") {
      if (currentText(cv, change.target) !== change.before) {
        // The text was changed by another accepted suggestion; this one no longer applies.
        setChanges((list) => list.filter((item) => item.id !== change.id));
        setTailorChanges((list) => list.filter((item) => item.id !== change.id));
        return;
      }
      next = applyChanges(cv, [change]);
    } else if (decision !== "accepted" && previous === "accepted") {
      next = applyChanges(cv, [{ ...change, before: change.after, after: change.before }]);
    }
    setCv(next);
    setDecisions((map) => ({ ...map, [change.id]: decision }));
  }

  function acceptAll(list: Change[]) {
    if (!cv) return;
    let next = cv;
    const accepted: Record<string, Decision> = {};
    for (const change of list) {
      if ((decisions[change.id] ?? "pending") !== "pending") continue;
      if (currentText(next, change.target) !== change.before) continue;
      next = applyChanges(next, [change]);
      accepted[change.id] = "accepted";
    }
    setCv(next);
    setDecisions((map) => ({ ...map, ...accepted }));
  }

  async function runRewrite() {
    if (!cv) return;
    setRewrite({ state: "running", status: "Starting…", notes: [], error: "" });
    setChanges([]);
    try {
      const response = await fetch("/api/fix/rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cv }),
      });
      if (!response.ok || !response.body) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(body?.error ?? "The rewrite could not start. Try again in a moment.");
      }
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      const handle = (event: RewriteEvent) => {
        if (event.type === "status") setRewrite((state) => ({ ...state, status: event.message }));
        else if (event.type === "change")
          setChanges((list) => [...list, { ...event.change, id: `rewrite:${event.change.id}` }]);
        else if (event.type === "note") setRewrite((state) => ({ ...state, notes: [...state.notes, event.message] }));
        else if (event.type === "error") setRewrite((state) => ({ ...state, state: "done", error: event.message }));
        else setRewrite((state) => ({ ...state, state: "done", status: "" }));
      };
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) if (line.trim()) handle(JSON.parse(line) as RewriteEvent);
      }
      setRewrite((state) => ({ ...state, state: "done" }));
    } catch (error) {
      setRewrite((state) => ({
        ...state,
        state: "done",
        error: error instanceof TypeError ? NETWORK_ERROR : (error as Error).message,
      }));
    }
  }

  async function runTailor() {
    if (!cv) return;
    setTailor({ busy: true, error: "", result: null });
    setTailorChanges([]);
    try {
      const response = await fetch("/api/fix/tailor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cv, jobAdvert }),
      });
      const body = (await response.json().catch(() => null)) as
        (TailorResponse & { error?: string; details?: { message: string }[] }) | null;
      if (!response.ok || !body) {
        throw new Error(body?.details?.[0]?.message ?? body?.error ?? "The comparison failed. Try again in a moment.");
      }
      setTailorChanges(body.changes.map((change) => ({ ...change, id: `tailor:${change.id}` })));
      setTailor({ busy: false, error: "", result: body });
    } catch (error) {
      setTailor({
        busy: false,
        result: null,
        error: error instanceof TypeError ? NETWORK_ERROR : (error as Error).message,
      });
    }
  }

  function openInBuilder() {
    if (!cv) return;
    const existing = loadDraft();
    const hasWork = Boolean(existing.cv.basics.fullName || existing.cv.experience.length || existing.cv.summary);
    if (hasWork && !window.confirm("This replaces the CV currently saved in the builder. Continue?")) return;
    if (!saveDraft({ cv: fitCv(cv), settings, step: 0 })) {
      window.alert("Your browser would not save the CV. Allow site storage for this site and try again.");
      return;
    }
    const historyId = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : "";
    if (user && historyId) {
      // Best effort: the history row appears once the table exists; opening the builder never waits for it.
      void saveHistory(user.id, historyId, "fix", { cv: fitCv(cv), settings, step: 0 }).catch(() => undefined);
    }
    router.push(`/builder?from=fix${historyId ? `&h=${historyId}` : ""}`);
  }

  if (!parsed || !cv || !score || !initialScore) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-14">
        <h1 className="text-[clamp(2.4rem,6vw,3.75rem)] font-extrabold">Fix my CV</h1>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">
          Upload the CV you have now. You get a score out of 100 with the reasons behind it, then a suggested rewrite
          you can accept or reject line by line.
        </p>
        <div className="mt-8">
          <UploadDrop
            busy={upload.busy}
            progress={upload.progress}
            error={upload.error}
            onFile={(file) => void handleFile(file)}
            onError={(error) => setUpload({ busy: false, progress: null, error })}
          />
        </div>
        <ul className="mt-8 space-y-2 text-[0.95rem] text-ink-soft">
          <li>Your file is read to produce your result. It is not shown to anyone and is not kept on our servers.</li>
          <li>
            The rewrite never adds employers, dates or numbers. Where a number would help, it leaves a marked gap.
          </li>
          <li>Free, with a daily fair-use limit on AI rewrites.</li>
        </ul>
      </div>
    );
  }

  const gained = score.total - initialScore.total;

  return (
    <div ref={resultTop} className="mx-auto max-w-[88rem] scroll-mt-4 px-4 pb-16 pt-8 sm:px-5">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div className="min-w-0">
          <h1 className="text-4xl font-extrabold">Your CV, scored</h1>
          <p className="mt-2 text-ink-soft">
            {parsed.filename}.{" "}
            <button type="button" onClick={startOver} className="font-semibold text-ink underline">
              Upload a different file
            </button>
          </p>
          <Button size="lg" onClick={openInBuilder} className="mt-4 w-full sm:w-auto lg:hidden">
            <Pencil size={18} aria-hidden="true" />
            Edit and download
          </Button>
          <Button size="lg" variant="secondary" onClick={() => setPreviewOpen(true)} className="mt-3 w-full sm:w-auto lg:hidden">
            <Eye size={18} aria-hidden="true" />
            View full CV
          </Button>
          <Button size="lg" variant="secondary" onClick={startOver} className="mt-3 w-full sm:ml-3 sm:w-auto lg:hidden">
            <Upload size={18} aria-hidden="true" />
            Upload another CV
          </Button>
          <Notices items={parsed.notices} />

          <div className="mt-6">
            <ScorePanel score={score} />
            {gained !== 0 && (
              <p role="status" className="mt-3 font-semibold text-ok">
                {gained > 0 ? `Up ${gained} points` : `Down ${-gained} points`} from {initialScore.total} when you
                uploaded it.
              </p>
            )}
          </div>

          <Section title="File checks">
            <ul className="space-y-1.5 rounded-xl border border-line bg-paper p-4 text-[0.95rem]">
              {parsed.fileChecks.map((finding) => (
                <li key={finding.text} className="flex gap-2">
                  {finding.ok ? (
                    <Check size={18} className="mt-0.5 shrink-0 text-ok" aria-label="Good:" />
                  ) : (
                    <CircleAlert size={18} className="mt-0.5 shrink-0 text-pen" aria-label="To fix:" />
                  )}
                  {finding.text}
                </li>
              ))}
              {parsed.languageIssues.map((issue) => (
                <li key={issue.quote} className="flex gap-2">
                  <CircleAlert size={18} className="mt-0.5 shrink-0 text-pen" aria-label="Spelling or grammar:" />
                  <span>
                    “{issue.quote}”: {issue.problem}
                  </span>
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Rewrite">
            {rewrite.state === "idle" && (
              <>
                <div className="rounded-xl border-2 border-dashed border-line bg-desk-deep p-4 opacity-80">
                  <p className="mb-4 text-ink-soft">
                    Get stronger wording for your profile and bullet points. You decide which changes to keep.
                  </p>
                  <Button
                    size="lg"
                    disabled
                    aria-disabled="true"
                    className="!border-line !bg-desk !text-ink-soft !shadow-none"
                  >
                    Rewrite my CV
                  </Button>
                  <p role="status" className="mt-3 text-sm font-semibold text-ink-soft">
                    Service not available yet. Coming soon.
                  </p>
                </div>
              </>
            )}
            {rewrite.state === "running" && (
              <p role="status" className="mb-4 flex items-center gap-3 font-semibold">
                <span className="h-3 w-3 animate-pulse rounded-full bg-ink" aria-hidden="true" />
                {rewrite.status}
              </p>
            )}
            {rewrite.error && (
              <p role="alert" className="mb-4 rounded-lg border-2 border-pen bg-paper p-4 font-medium text-pen">
                {rewrite.error}
              </p>
            )}
            {changes.length > 0 && (
              <ChangeList
                cv={cv}
                changes={changes}
                decisions={decisions}
                onDecide={decide}
                onAcceptAll={() => acceptAll(changes)}
              />
            )}
            {rewrite.state === "done" && changes.length === 0 && !rewrite.error && (
              <p className="rounded-lg bg-paper p-4">
                No wording changes to suggest. See the checklist above for what else to improve.
              </p>
            )}
            <Notices items={rewrite.notes} />
            {rewrite.state === "done" && (
              <button type="button" onClick={() => void runRewrite()} className="mt-4 text-sm font-semibold underline">
                Run the rewrite again
              </button>
            )}
          </Section>

          <Section title="Tailor to a job (optional)">
            <TextAreaField
              label="Paste the job advert"
              hint="The comparison shows which of the advert's words your CV already uses and which it is missing."
              rows={6}
              value={jobAdvert}
              onValue={setJobAdvert}
              maxLength={12000}
            />
            <Button
              variant="secondary"
              className="mt-3"
              disabled={tailor.busy || jobAdvert.trim().length < 80}
              onClick={() => void runTailor()}
            >
              {tailor.busy ? "Comparing…" : "Compare with this job"}
            </Button>
            {tailor.error && (
              <p role="alert" className="mt-4 rounded-lg border-2 border-pen bg-paper p-4 font-medium text-pen">
                {tailor.error}
              </p>
            )}
            {tailor.result && (
              <div className="mt-6">
                <p className="font-display text-xl font-bold">
                  Your CV uses {tailor.result.gap.matched.length} of the advert&apos;s{" "}
                  {tailor.result.gap.keywords.length} key terms ({tailor.result.gap.coverage}%)
                </p>
                <Notices items={tailor.result.notices} />
                {tailor.result.gap.matched.length > 0 && (
                  <>
                    <h3 className="mb-2 mt-5 font-sans text-[0.95rem] font-semibold tracking-normal">
                      Already in your CV
                    </h3>
                    <ul className="flex flex-wrap gap-2">
                      {tailor.result.gap.matched.map((keyword) => (
                        <li key={keyword} className="rounded-full border border-ok bg-paper px-3 py-1 text-sm text-ok">
                          {keyword}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {tailor.result.advice.length > 0 && (
                  <>
                    <h3 className="mb-2 mt-5 font-sans text-[0.95rem] font-semibold tracking-normal">
                      Missing from your CV
                    </h3>
                    <ul className="divide-y divide-line rounded-xl border border-line bg-paper">
                      {tailor.result.advice.map((item) => (
                        <li key={item.keyword} className="px-4 py-3 text-[0.95rem]">
                          <span className="font-semibold">{item.keyword}</span>
                          <span className="block text-ink-soft">{item.advice}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {tailorChanges.length > 0 && (
                  <div className="mt-6">
                    <ChangeList
                      cv={cv}
                      changes={tailorChanges}
                      decisions={decisions}
                      onDecide={decide}
                      onAcceptAll={() => acceptAll(tailorChanges)}
                    />
                  </div>
                )}
              </div>
            )}
          </Section>

          <Section title="Finish in the builder">
            <p className="mb-4 text-ink-soft">
              Fill any highlighted gaps, choose a template and download as PDF, Word or plain text.
            </p>
            <Button size="lg" onClick={openInBuilder}>
              Edit and download
            </Button>
          </Section>
        </div>

        <section
          aria-label="CV preview"
          className={
            "flex-col lg:sticky lg:top-4 lg:flex lg:h-[calc(100vh-2rem)] lg:self-start lg:rounded-xl lg:bg-desk-deep lg:p-4 " +
            (previewOpen ? "fixed inset-0 z-40 flex bg-desk-deep p-4 pt-16" : "hidden")
          }
        >
          {previewOpen && (
            <Button
              variant="secondary"
              onClick={() => setPreviewOpen(false)}
              className="fixed right-4 top-4 z-50 lg:hidden"
            >
              <X size={17} aria-hidden="true" />
              Close
            </Button>
          )}
          <CvPreview
            cv={cv}
            settings={settings}
            topActions={<DownloadMenu cv={cv} settings={settings} />}
            actions={
              <>
                <EditHint />
                <button
                  type="button"
                  onClick={startOver}
                  title="Upload another CV to fix"
                  aria-label="Upload another CV"
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border-2 border-ink bg-paper px-2.5 font-semibold text-ink hover:bg-desk-deep"
                >
                  <Upload size={15} aria-hidden="true" />
                  <span className="whitespace-nowrap">
                    <span className="sm:hidden">New CV</span>
                    <span className="hidden sm:inline">Upload another CV</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={openInBuilder}
                  title="Edit and download this CV in the builder"
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border-2 border-ink bg-marker px-2.5 font-semibold text-on-marker hover:bg-marker-deep"
                >
                  <Pencil size={15} aria-hidden="true" />
                  Edit
                </button>
              </>
            }
          >
            <DesignControls
              compact
              className="contents"
              settings={settings}
              onChange={(change) => setSettings((current) => ({ ...current, ...change }))}
            />
          </CvPreview>
        </section>
      </div>
    </div>
  );
}
