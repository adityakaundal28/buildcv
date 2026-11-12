"use client";

import { Check, Undo2, X } from "lucide-react";
import type { ReactNode } from "react";
import type { CvDocument } from "@/lib/cv/schema";
import { changeLabel, type Change } from "@/lib/fix/changes";
import { diffWords } from "@/lib/fix/diff";
import { cn } from "@/lib/utils";

export type Decision = "pending" | "accepted" | "rejected";

/** Renders text with [bracketed placeholders] highlighted as gaps for the user to fill. */
function withPlaceholders(text: string, keyPrefix: string): ReactNode[] {
  return text.split(/(\[[^\]]{1,40}\])/).map((part, index) =>
    /^\[[^\]]{1,40}\]$/.test(part) ? (
      <mark key={`${keyPrefix}-${index}`} className="marker font-semibold text-ink">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

function ChangeCard({
  change,
  label,
  decision,
  onDecide,
}: {
  change: Change;
  label: string;
  decision: Decision;
  onDecide: (decision: Decision) => void;
}) {
  const parts = diffWords(change.before, change.after);
  return (
    <li
      className={cn(
        "rounded-xl border-2 bg-paper",
        decision === "accepted" ? "border-ok" : decision === "rejected" ? "border-line opacity-70" : "border-ink",
      )}
    >
      <p className="border-b border-line px-4 py-2 text-sm font-semibold text-ink-soft">{label}</p>
      <div className="grid gap-px bg-line sm:grid-cols-2">
        <div className="bg-paper p-4">
          <p className="mb-1 text-sm font-semibold">Before</p>
          <p className="text-[0.95rem]">
            {parts
              .filter((part) => part.kind !== "added")
              .map((part, index) =>
                part.kind === "removed" ? (
                  <del key={index} className="bg-pen/10 text-pen decoration-pen">
                    {part.text}
                  </del>
                ) : (
                  <span key={index}>{part.text}</span>
                ),
              )}
          </p>
        </div>
        <div className="bg-paper p-4">
          <p className="mb-1 text-sm font-semibold">After</p>
          <p className="text-[0.95rem]">
            {parts
              .filter((part) => part.kind !== "removed")
              .map((part, index) =>
                part.kind === "added" ? (
                  <ins key={index} className="bg-ok/10 font-medium text-ok no-underline">
                    {withPlaceholders(part.text, `p${index}`)}
                  </ins>
                ) : (
                  <span key={index}>{part.text}</span>
                ),
              )}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 border-t border-line px-4 py-3">
        <p className="min-w-0 flex-1 basis-48 text-sm text-ink-soft">{change.reason}</p>
        {decision === "pending" ? (
          <>
            <button
              type="button"
              onClick={() => onDecide("rejected")}
              className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink px-3 py-1.5 text-sm font-semibold hover:bg-desk"
            >
              <X size={15} aria-hidden="true" />
              Keep original
            </button>
            <button
              type="button"
              onClick={() => onDecide("accepted")}
              className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-marker px-3 py-1.5 text-sm text-on-marker font-semibold hover:bg-marker-deep"
            >
              <Check size={15} aria-hidden="true" />
              Accept change
            </button>
          </>
        ) : (
          <>
            <span className={cn("text-sm font-semibold", decision === "accepted" ? "text-ok" : "text-ink-soft")}>
              {decision === "accepted" ? "Accepted" : "Original kept"}
            </span>
            <button
              type="button"
              onClick={() => onDecide("pending")}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-semibold underline hover:bg-desk"
            >
              <Undo2 size={15} aria-hidden="true" />
              Undo
            </button>
          </>
        )}
      </div>
    </li>
  );
}

interface ChangeListProps {
  cv: CvDocument;
  changes: Change[];
  decisions: Record<string, Decision>;
  onDecide: (change: Change, decision: Decision) => void;
  onAcceptAll: () => void;
}

export function ChangeList({ cv, changes, decisions, onDecide, onAcceptAll }: ChangeListProps) {
  const pending = changes.filter((change) => (decisions[change.id] ?? "pending") === "pending").length;
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="font-semibold" role="status">
          {changes.length} suggested {changes.length === 1 ? "change" : "changes"}, {pending} still to review
        </p>
        {pending > 1 && (
          <button
            type="button"
            onClick={onAcceptAll}
            className="rounded-lg border-2 border-ink px-3 py-1.5 text-sm font-semibold hover:bg-paper"
          >
            Accept all remaining
          </button>
        )}
      </div>
      <ul className="space-y-4">
        {changes.map((change) => (
          <ChangeCard
            key={change.id}
            change={change}
            label={changeLabel(cv, change.target)}
            decision={decisions[change.id] ?? "pending"}
            onDecide={(decision) => onDecide(change, decision)}
          />
        ))}
      </ul>
    </div>
  );
}
