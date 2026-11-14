"use client";

import { LifeBuoy, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { errorMessage, raiseTicket } from "@/lib/supabase/cloud";

const MAX = 2000;

/** A small corner button for the home page that opens a short "write your question and send" form. */
export function RaiseTicket() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointer = (event: MouseEvent) => {
      if (root.current && !root.current.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onPointer);
    };
  }, [open]);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (message.trim().length < 5) {
      setError("Please write your question first.");
      return;
    }
    setBusy(true);
    try {
      await raiseTicket(message, email);
      setSent(true);
      setMessage("");
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div ref={root} className="fixed bottom-4 left-4 z-30 flex flex-col items-start gap-3">
      {open && (
        <div
          role="dialog"
          aria-label="Raise a ticket"
          className="light-scope w-80 max-w-[calc(100vw-2rem)] rounded-xl border-2 border-ink bg-paper p-4 shadow-[4px_4px_0_var(--ink)]"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="font-display text-lg font-bold leading-tight">Raise a ticket</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="rounded-md p-1 text-ink-soft hover:bg-desk-deep hover:text-ink"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          {sent ? (
            <div role="status" className="mt-3 text-sm">
              <p className="font-semibold text-ok">Ticket sent.</p>
              <p className="mt-1 text-ink-soft">Thanks. We will reply to the email you gave, if you gave one.</p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-3 rounded-lg border-2 border-ink bg-paper px-3 py-1.5 text-sm font-semibold hover:bg-desk"
              >
                Send another
              </button>
            </div>
          ) : (
            <form onSubmit={send} className="mt-3 space-y-2">
              <label htmlFor={`${id}-q`} className="text-sm font-semibold">
                Your question
              </label>
              <textarea
                id={`${id}-q`}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                maxLength={MAX}
                rows={4}
                placeholder="Write your question or problem here"
                className="w-full resize-y rounded-lg border-2 border-line bg-paper px-3 py-2 text-sm"
              />
              <label htmlFor={`${id}-e`} className="block text-sm font-semibold">
                Your email <span className="font-normal text-ink-soft">(so we can reply)</span>
              </label>
              <input
                id={`${id}-e`}
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                maxLength={200}
                className="w-full rounded-lg border-2 border-line bg-paper px-3 py-2 text-sm"
              />
              {error && (
                <p role="alert" className="text-sm font-medium text-pen">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-lg border-2 border-ink bg-marker px-3 py-2 text-sm font-semibold text-on-marker hover:bg-marker-deep disabled:opacity-60"
              >
                {busy ? "Sending…" : "Send"}
              </button>
            </form>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="light-scope flex items-center gap-1.5 rounded-full border-2 border-ink bg-paper px-3 py-2 text-sm font-semibold shadow-[3px_3px_0_var(--ink)] hover:bg-desk"
      >
        <LifeBuoy size={16} aria-hidden="true" />
        Raise a ticket
      </button>
    </div>
  );
}
