"use client";

import { Bitcoin, Check, Lock, LockOpen, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { checkInRemote, errorMessage, loadClaim, submitClaim, type Claim } from "@/lib/supabase/cloud";
import { useSession } from "@/lib/supabase/use-session";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "buildcv-streak";
/** The day the reminder popup was last shown, so it appears once a day rather than on every page view. */
const REMINDER_KEY = "buildcv-streak-reminder";
const REMINDER_SECONDS = 15;
const GOAL = 7;
/** Loose shape check for the common Bitcoin address formats (legacy, script and bech32). */
const BTC_ADDRESS = /^(bc1[a-z0-9]{25,62}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$/;

interface Streak {
  count: number;
  last: string;
}

/** A calendar day in the visitor's own time zone, as YYYY-MM-DD. */
function dayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function checkIn(previous: Streak | null, now = new Date()): Streak {
  const today = dayKey(now);
  if (!previous) return { count: 1, last: today };
  if (previous.last === today) return previous;
  const yesterday = dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  // A missed day starts the run again. Once the goal is reached the count stays there.
  if (previous.last === yesterday) return { count: Math.min(previous.count + 1, GOAL), last: today };
  return previous.count >= GOAL ? previous : { count: 1, last: today };
}

function load(): Streak | null {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
    if (saved && Number.isInteger(saved.count) && typeof saved.last === "string") {
      return { count: Math.min(Math.max(saved.count, 0), GOAL), last: saved.last };
    }
  } catch {
    /* Blocked storage or corrupt data: start a fresh streak. */
  }
  return null;
}

/**
 * A small corner button for the home page. It opens a 7-day check-in table; the address box
 * stays locked until seven days in a row have been reached.
 */
export function StreakReward() {
  const [streak, setStreak] = useState<Streak | null>(null);
  const [open, setOpen] = useState(false);
  const [reminder, setReminder] = useState(false);
  const { user } = useSession();
  const [address, setAddress] = useState("");
  const [touched, setTouched] = useState(false);
  const [claimBusy, setClaimBusy] = useState(false);
  const [claimError, setClaimError] = useState("");
  /** The streak kept on the server for a signed-in person; null for guests or if the database is not set up. */
  const [remote, setRemote] = useState<{ userId: string; count: number; claim: Claim | null } | null>(null);
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);

  // Opening the home page counts as today's visit.
  useEffect(() => {
    const next = checkIn(load());
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStreak(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* The count still shows for this visit. */
    }
  }, []);

  // Signed in: count today's visit on the server, which keeps the streak where it cannot be edited.
  const userId = user?.id ?? null;
  useEffect(() => {
    if (!userId) return;
    let active = true;
    void (async () => {
      try {
        const state = await checkInRemote();
        const claim = await loadClaim();
        if (active) setRemote({ userId, count: state.count, claim });
      } catch {
        // The tables are not created yet: fall back to the streak kept in this browser.
        if (active) setRemote(null);
      }
    })();
    return () => {
      active = false;
    };
  }, [userId]);

  // Once a day, a moment after the page opens, remind the visitor about the streak.
  useEffect(() => {
    const today = dayKey(new Date());
    let seen: string | null = null;
    try {
      seen = window.localStorage.getItem(REMINDER_KEY);
    } catch {
      /* Blocked storage: the reminder may show on every visit, which is harmless. */
    }
    if (seen === today) return;
    const show = window.setTimeout(() => {
      setReminder(true);
      try {
        window.localStorage.setItem(REMINDER_KEY, today);
      } catch {
        /* Ignore. */
      }
    }, 1200);
    return () => window.clearTimeout(show);
  }, []);

  // The reminder goes away on its own after a short while.
  useEffect(() => {
    if (!reminder) return;
    const hide = window.setTimeout(() => setReminder(false), REMINDER_SECONDS * 1000);
    return () => window.clearTimeout(hide);
  }, [reminder]);

  // Escape or a click outside closes the table.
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

  if (!streak) return null;

  const account = userId && remote?.userId === userId ? remote : null;
  const done = account ? account.count : streak.count;
  const unlocked = done >= GOAL;
  const valid = BTC_ADDRESS.test(address.trim());

  async function sendAddress() {
    setTouched(true);
    setClaimError("");
    if (!valid || !account) return;
    setClaimBusy(true);
    try {
      await submitClaim(address);
      const claim = await loadClaim();
      setRemote((current) => (current ? { ...current, claim } : current));
    } catch (failure) {
      setClaimError(errorMessage(failure));
    } finally {
      setClaimBusy(false);
    }
  }

  return (
    <div ref={root} className="fixed bottom-4 right-4 z-30 flex flex-col items-end gap-3">
      {/* Someone who is already signed in does not need the "sign up" nudge. */}
      {reminder && !open && !user && (
        <div
          role="status"
          className="light-scope relative w-72 max-w-[calc(100vw-2rem)] rounded-xl border-2 border-ink bg-paper p-4 shadow-[4px_4px_0_var(--ink)]"
        >
          {/* The tail: points down at the streak button. */}
          <span
            aria-hidden="true"
            className="absolute -bottom-[9px] right-4 h-4 w-4 rotate-45 border-b-2 border-r-2 border-ink bg-paper"
          />
          <button
            type="button"
            onClick={() => setReminder(false)}
            aria-label="Dismiss this reminder"
            className="absolute right-1.5 top-1.5 rounded p-1 text-ink-soft hover:bg-desk-deep hover:text-ink"
          >
            <X size={14} aria-hidden="true" />
          </button>
          <p className="pr-5 font-display text-lg font-bold leading-tight">Keep a 7-day streak, win $10</p>
          <p className="mt-1 text-sm text-ink-soft">
            Visit every day for 7 days in a row to earn $10 in Bitcoin. Sign up so your streak is saved every day.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              href="/signup"
              className="rounded-lg border-2 border-ink bg-marker px-3 py-1.5 text-sm font-semibold text-on-marker shadow-[2px_2px_0_var(--ink)] hover:bg-marker-deep"
            >
              Sign up
            </Link>
            <button
              type="button"
              onClick={() => {
                setReminder(false);
                setOpen(true);
              }}
              className="rounded-lg border-2 border-ink bg-paper px-3 py-1.5 text-sm font-semibold hover:bg-desk"
            >
              See my streak
            </button>
          </div>
        </div>
      )}

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="7-day streak"
          className="light-scope w-72 max-w-[calc(100vw-2rem)] rounded-xl border-2 border-ink bg-paper p-4 shadow-[4px_4px_0_var(--ink)]"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-display text-lg font-bold leading-tight">7-day streak</p>
              <p className="text-sm text-ink-soft">
                Visit every day for 7 days in a row. Miss a day and it starts again.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close the streak table"
              className="rounded-md p-1 text-ink-soft hover:bg-desk-deep hover:text-ink"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          <ol className="mt-3 grid grid-cols-7 gap-1.5" aria-label={`${done} of ${GOAL} days done`}>
            {Array.from({ length: GOAL }, (_, index) => {
              const reached = index < done;
              const last = index === GOAL - 1;
              return (
                <li
                  key={index}
                  className={cn(
                    "flex aspect-square flex-col items-center justify-center rounded-md border-2 text-[0.7rem] font-bold leading-none",
                    reached ? "border-ink bg-marker text-on-marker" : "border-line bg-desk text-ink-soft",
                    last && !reached && "border-dashed",
                  )}
                >
                  <span className="sr-only">Day {index + 1}: {reached ? "done" : "not yet"}</span>
                  {reached ? <Check size={14} aria-hidden="true" /> : <span aria-hidden="true">{index + 1}</span>}
                  {last && (
                    <span aria-hidden="true" className="mt-0.5 text-[0.55rem]">
                      $10
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
          <p className="mt-2 text-sm font-semibold">
            {unlocked
              ? account
                ? "7 days done. The address box is open."
                : "7 days done. Sign in to claim."
              : `${GOAL - done} more ${GOAL - done === 1 ? "day" : "days"} to unlock`}
          </p>

          {account?.claim ? (
            <div className="mt-3 rounded-lg border-2 border-ok p-3 text-sm">
              <p className="flex items-center gap-1.5 font-semibold text-ok">
                <Check size={15} aria-hidden="true" />
                {account.claim.paid ? "Reward sent" : "Address received"}
              </p>
              <p className="mt-1 break-all text-ink-soft">{account.claim.address}</p>
              {!account.claim.paid && (
                <p className="mt-1 text-ink-soft">We will send your reward to this address.</p>
              )}
            </div>
          ) : (
            <div className="mt-3">
              <label htmlFor={`${panelId}-btc`} className="flex items-center gap-1.5 text-sm font-semibold">
                {unlocked && account ? <LockOpen size={15} aria-hidden="true" /> : <Lock size={15} aria-hidden="true" />}
                Your BTC address
              </label>
              <input
                id={`${panelId}-btc`}
                type="text"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                disabled={!unlocked || !account || claimBusy}
                placeholder={unlocked && account ? "Paste your Bitcoin address" : "Locked until day 7"}
                spellCheck={false}
                autoComplete="off"
                maxLength={90}
                aria-invalid={unlocked && touched && !valid}
                className="mt-1 w-full rounded-lg border-2 border-line bg-paper px-3 py-2 text-sm disabled:cursor-not-allowed disabled:bg-desk-deep disabled:text-ink-soft"
              />
              {unlocked && account && touched && !valid && (
                <p role="alert" className="mt-1 text-sm font-medium text-pen">
                  That does not look like a Bitcoin address.
                </p>
              )}
              {claimError && (
                <p role="alert" className="mt-1 text-sm font-medium text-pen">
                  {claimError}
                </p>
              )}
              <button
                type="button"
                disabled={!unlocked || !account || claimBusy}
                onClick={() => void sendAddress()}
                className="mt-2 w-full rounded-lg border-2 border-ink bg-marker px-3 py-2 text-sm font-semibold text-on-marker hover:bg-marker-deep disabled:cursor-not-allowed disabled:border-line disabled:bg-desk-deep disabled:text-ink-soft"
              >
                {claimBusy ? "Saving…" : unlocked && account ? "Submit my address" : "Locked"}
              </button>
              {!account && (
                <p className="mt-2 text-sm text-ink-soft">
                  {userId ? (
                    "Your streak is saved in this browser for now. Account streaks are not switched on yet."
                  ) : (
                    <>
                      Only streaks saved to an account count towards the reward.{" "}
                      <Link href="/signup" className="font-semibold text-ink underline">
                        Sign up
                      </Link>{" "}
                      to save yours.
                    </>
                  )}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          setReminder(false);
          setOpen(!open);
        }}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={`7-day streak, ${done} of ${GOAL} days. ${open ? "Close" : "Open"}`}
        title="7-day streak"
        className="light-scope relative flex h-12 w-12 items-center justify-center rounded-full border-2 border-ink bg-marker text-on-marker shadow-[3px_3px_0_var(--ink)] hover:bg-marker-deep"
      >
        {!open && (
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-2 border-marker-deep motion-safe:animate-ping"
          />
        )}
        <Bitcoin size={24} aria-hidden="true" className="relative" />
        <span
          aria-hidden="true"
          className="absolute -right-1 -top-1 rounded-full border-2 border-ink bg-paper px-1 text-[0.65rem] font-bold leading-4 text-ink"
        >
          {done}/{GOAL}
        </span>
      </button>
    </div>
  );
}
