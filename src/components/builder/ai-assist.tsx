"use client";

import { Sparkles } from "lucide-react";
import { useState } from "react";
import { ChangeList, type Decision } from "@/components/fix/change-list";
import { Button } from "@/components/ui/button";
import { useBuilder } from "@/lib/builder/store";
import { fitCv, type CvDocument } from "@/lib/cv/schema";
import { applyChanges, currentText, type Change } from "@/lib/fix/changes";

const NETWORK_ERROR = "Could not reach the server. Check your connection and try again.";

type StreamEvent =
  | { type: "status" | "note"; message: string }
  | { type: "change"; change: Change }
  | { type: "done" }
  | { type: "error"; message: string };

function hasWork(cv: CvDocument): boolean {
  return Boolean(cv.basics.fullName || cv.summary || cv.experience.length);
}

/** Free AI helper: arranges pasted text into the builder, and suggests better wording for what is there. */
export function AiAssist() {
  const { cv, updateCv, setStep } = useBuilder();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState<"" | "arrange" | "improve">("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [changes, setChanges] = useState<Change[]>([]);
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});

  async function arrange() {
    if (hasWork(cv) && !window.confirm("This replaces what you have typed so far with the arranged version. Continue?")) return;
    setBusy("arrange");
    setError("");
    setMessage("");
    setChanges([]);
    try {
      const response = await fetch("/api/builder/arrange", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const body = (await response.json().catch(() => null)) as
        | { cv?: CvDocument; mode?: string; notices?: string[]; error?: string }
        | null;
      if (!response.ok || !body?.cv) throw new Error(body?.error ?? "Could not arrange that text. Try again in a moment.");
      const arranged = fitCv(body.cv);
      updateCv(() => arranged);
      setStep(1);
      setText("");
      setMessage(
        `${body.mode === "ai" ? "Done. The AI sorted your text into the steps." : "Done."} ${(body.notices ?? []).join(" ")} Check each step before you download.`.trim(),
      );
    } catch (e) {
      setError(e instanceof TypeError ? NETWORK_ERROR : (e as Error).message);
    } finally {
      setBusy("");
    }
  }

  async function improve() {
    setBusy("improve");
    setError("");
    setMessage("");
    setChanges([]);
    setDecisions({});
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
      let proposed = 0;
      const handle = (event: StreamEvent) => {
        if (event.type === "change") {
          proposed += 1;
          setChanges((list) => [...list, { ...event.change, id: `rewrite:${event.change.id}` }]);
        } else if (event.type === "error") setError(event.message);
      };
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) if (line.trim()) handle(JSON.parse(line) as StreamEvent);
      }
      if (proposed === 0) setMessage("Nothing to improve: your wording already reads well.");
    } catch (e) {
      setError(e instanceof TypeError ? NETWORK_ERROR : (e as Error).message);
    } finally {
      setBusy("");
    }
  }

  function decide(change: Change, decision: Decision) {
    const previous = decisions[change.id] ?? "pending";
    if (decision === "accepted" && previous !== "accepted") {
      if (currentText(cv, change.target) !== change.before) {
        setChanges((list) => list.filter((item) => item.id !== change.id));
        return;
      }
      updateCv((current) => applyChanges(current, [change]));
    } else if (decision !== "accepted" && previous === "accepted") {
      updateCv((current) => applyChanges(current, [{ ...change, before: change.after, after: change.before }]));
    }
    setDecisions((map) => ({ ...map, [change.id]: decision }));
  }

  function acceptAll() {
    let next = cv;
    const accepted: Record<string, Decision> = {};
    for (const change of changes) {
      if ((decisions[change.id] ?? "pending") !== "pending") continue;
      if (currentText(next, change.target) !== change.before) continue;
      next = applyChanges(next, [change]);
      accepted[change.id] = "accepted";
    }
    updateCv(() => next);
    setDecisions((map) => ({ ...map, ...accepted }));
  }

  return (
    <details className="mb-6 rounded-xl border-2 border-ink bg-paper p-4">
      <summary className="flex cursor-pointer items-center gap-2 font-semibold">
        <Sparkles size={18} aria-hidden="true" />
        Let AI do it for me (free)
      </summary>
      <div className="mt-4 space-y-4">
        <div>
          <label htmlFor="ai-text" className="mb-1 block font-semibold">
            Paste your old CV, notes, or anything about your work
          </label>
          <textarea
            id="ai-text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={6}
            maxLength={20000}
            placeholder="Paste text here. The AI sorts it into details, profile, experience, education and skills for you."
            className="w-full rounded-lg border-2 border-ink bg-paper p-3 text-[0.95rem]"
          />
          <Button onClick={arrange} disabled={busy !== "" || text.trim().length < 40} className="mt-2">
            {busy === "arrange" ? "Arranging…" : "Arrange it for me"}
          </Button>
        </div>

        <div className="border-t border-line pt-4">
          <p className="mb-2 text-ink-soft">Already filled in? The AI can suggest stronger wording. You approve each change.</p>
          <Button variant="secondary" onClick={improve} disabled={busy !== "" || !hasWork(cv)}>
            {busy === "improve" ? "Improving…" : "Improve my wording"}
          </Button>
        </div>

        <p role="status" className={error ? "font-semibold text-pen" : "text-ink-soft"}>
          {error || message}
        </p>

        {changes.length > 0 && (
          <ChangeList cv={cv} changes={changes} decisions={decisions} onDecide={decide} onAcceptAll={acceptAll} />
        )}
      </div>
    </details>
  );
}
