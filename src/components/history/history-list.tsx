"use client";

import { FileText, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { DRAFT_KEY, draftFromUnknown, hasWork, saveDraft } from "@/lib/builder/storage";
import { authConfigured } from "@/lib/supabase/client";
import { deleteHistory, errorMessage, listHistory, type HistoryEntry } from "@/lib/supabase/cloud";
import { useSession } from "@/lib/supabase/use-session";

function when(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

/** The signed-in person's earlier CVs, newest first, each one reopenable in the builder. */
export function HistoryList() {
  const router = useRouter();
  const { user, ready } = useSession();
  const [entries, setEntries] = useState<HistoryEntry[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    let active = true;
    listHistory().then(
      (rows) => {
        if (active) setEntries(rows);
      },
      (failure) => {
        if (!active) return;
        const message = errorMessage(failure);
        setError(
          /relation|does not exist|schema cache/i.test(message)
            ? "History is not switched on yet. The site owner needs to run supabase/history.sql once."
            : message,
        );
      },
    );
    return () => {
      active = false;
    };
  }, [user]);

  function open(entry: HistoryEntry) {
    const draft = draftFromUnknown(entry.draft);
    if (!draft || !hasWork(draft)) {
      setError("That saved CV could not be opened.");
      return;
    }
    let existing: string | null = null;
    try {
      existing = window.localStorage.getItem(DRAFT_KEY);
    } catch {
      existing = null;
    }
    if (existing && !window.confirm("This replaces the CV currently in the builder. Continue?")) return;
    if (!saveDraft({ ...draft, step: 1 })) {
      setError("Your browser would not save the CV. Allow site storage for this site and try again.");
      return;
    }
    router.push(`/builder?from=history&h=${encodeURIComponent(entry.id)}&src=${entry.source}`);
  }

  async function remove(entry: HistoryEntry) {
    if (!window.confirm(`Delete "${entry.title || "Untitled CV"}" from your history? This cannot be undone.`)) return;
    try {
      await deleteHistory(entry.id);
      setEntries((current) => current?.filter((item) => item.id !== entry.id) ?? null);
    } catch (failure) {
      setError(errorMessage(failure));
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-14">
      <h1 className="text-[clamp(2.2rem,5vw,3.25rem)] font-extrabold">Your history</h1>
      <p className="mt-3 max-w-2xl text-lg text-ink-soft">
        The CVs you have worked on while signed in, newest first. Open one to carry on where you stopped.
      </p>

      {!authConfigured || (ready && !user) ? (
        <p className="mt-8 rounded-xl border-2 border-line bg-paper p-5">
          History is kept for people with an account.{" "}
          <Link href="/signin" className="font-semibold underline">
            Sign in
          </Link>{" "}
          or{" "}
          <Link href="/signup" className="font-semibold underline">
            create an account
          </Link>{" "}
          to see yours.
        </p>
      ) : error ? (
        <p role="alert" className="mt-8 rounded-xl border-2 border-line bg-paper p-5">
          {error}
        </p>
      ) : entries === null ? (
        <p className="mt-8 text-ink-soft">Loading your history…</p>
      ) : entries.length === 0 ? (
        <p className="mt-8 rounded-xl border-2 border-line bg-paper p-5">
          Nothing here yet. Use{" "}
          <Link href="/builder" className="font-semibold underline">
            the builder
          </Link>{" "}
          or{" "}
          <Link href="/fix" className="font-semibold underline">
            Fix my CV
          </Link>{" "}
          while signed in and your work will appear here.
        </p>
      ) : (
        <ul className="mt-8 space-y-3">
          {entries.map((entry) => (
            <li key={entry.id} className="flex flex-wrap items-center gap-3 rounded-xl border-2 border-line bg-paper p-4">
              <FileText size={22} aria-hidden="true" className="shrink-0 text-ink-soft" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{entry.title || "Untitled CV"}</p>
                <p className="text-sm text-ink-soft">
                  {entry.source === "fix" ? "Fix my CV" : "Builder"} · {when(entry.updatedAt)}
                </p>
              </div>
              <Button onClick={() => open(entry)} className="px-3 py-1.5 text-sm">
                Open
              </Button>
              <Button
                variant="secondary"
                onClick={() => void remove(entry)}
                aria-label={`Delete ${entry.title || "Untitled CV"}`}
                className="px-3 py-1.5 text-sm"
              >
                <Trash2 size={15} aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
