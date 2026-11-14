import type { Draft } from "@/lib/builder/storage";
import { getSupabase } from "./client";

export interface StreakState {
  count: number;
  lastDay: string;
}

export interface Claim {
  address: string;
  paid: boolean;
}

function client() {
  const supabase = getSupabase();
  if (!supabase) throw new Error("Accounts are not set up.");
  return supabase;
}

/** Supabase errors are plain objects, not Error instances, so read the message from either. */
export function errorMessage(failure: unknown): string {
  if (failure instanceof Error) return failure.message;
  if (failure && typeof failure === "object" && "message" in failure && typeof failure.message === "string") {
    return failure.message;
  }
  return "Something went wrong. Please try again.";
}

/** The signed-in person's saved CV draft, or null when they have none yet. Row Level Security limits this to their own row. */
export async function loadCloudDraft(): Promise<unknown | null> {
  const { data, error } = await client().from("cvs").select("draft").maybeSingle();
  if (error) throw error;
  return data?.draft ?? null;
}

export async function saveCloudDraft(userId: string, draft: Draft): Promise<void> {
  const { error } = await client()
    .from("cvs")
    .upsert({ user_id: userId, draft, updated_at: new Date().toISOString() });
  if (error) throw error;
}

/** Counts today's visit on the server and returns the streak. */
export async function checkInRemote(): Promise<StreakState> {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const { data, error } = await client().rpc("check_in", { p_tz: timeZone });
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  return { count: Number(row?.day_count ?? 0), lastDay: String(row?.last_day ?? "") };
}

export async function loadClaim(): Promise<Claim | null> {
  const { data, error } = await client().from("reward_claims").select("btc_address, paid").maybeSingle();
  if (error) throw error;
  return data ? { address: data.btc_address, paid: Boolean(data.paid) } : null;
}

/** Saves the Bitcoin address. The server refuses unless the person has completed 7 days. */
export async function submitClaim(address: string): Promise<void> {
  const { error } = await client().rpc("claim_reward", { p_address: address.trim() });
  if (error) throw error;
}

/** Sends a support ticket. Works for guests too; the server checks the length and the email. */
export async function raiseTicket(message: string, email: string): Promise<void> {
  const { error } = await client().rpc("raise_ticket", { p_message: message.trim(), p_email: email.trim() || null });
  if (error) throw error;
}

/** 3 to 20 letters, numbers or underscores. The same rule is enforced again in the database. */
export const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,20}$/;

export interface Profile {
  username: string;
  fullName: string | null;
}

/** The signed-in person's profile. Null if the profiles table has not been created yet. */
export async function loadProfile(): Promise<Profile | null> {
  const { data, error } = await client().from("profiles").select("username, full_name").maybeSingle();
  if (error || !data) return null;
  return { username: data.username, fullName: data.full_name ?? null };
}

/** Asks the database whether a username is free. If the check is unavailable, sign-up is not blocked. */
export async function isUsernameAvailable(username: string): Promise<boolean> {
  const { data, error } = await client().rpc("username_available", { p_username: username });
  if (error) return true;
  return data === true;
}

export async function setUsername(username: string): Promise<string> {
  const { data, error } = await client().rpc("set_username", { p_username: username.trim() });
  if (error) throw error;
  return String(data);
}

// ---- History: the CVs a signed-in person has worked on ----

export type HistorySource = "builder" | "fix";

export interface HistoryEntry {
  id: string;
  source: HistorySource;
  title: string;
  draft: unknown;
  updatedAt: string;
}

/** A readable name for a history row: the CV name and headline. */
export function historyTitle(draft: Draft): string {
  const { fullName, headline } = draft.cv.basics;
  return [fullName, headline].filter(Boolean).join(" · ").slice(0, 200) || "Untitled CV";
}

/** Saves (or updates) one history row. The same id is reused while someone keeps working on the same CV. */
export async function saveHistory(userId: string, id: string, source: HistorySource, draft: Draft): Promise<void> {
  const { error } = await client()
    .from("cv_history")
    .upsert({ id, user_id: userId, source, title: historyTitle(draft), draft, updated_at: new Date().toISOString() });
  if (error) throw error;
}

export async function listHistory(limit = 30): Promise<HistoryEntry[]> {
  const { data, error } = await client()
    .from("cv_history")
    .select("id, source, title, draft, updated_at")
    .order("updated_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: String(row.id),
    source: row.source === "fix" ? ("fix" as const) : ("builder" as const),
    title: String(row.title ?? ""),
    draft: row.draft,
    updatedAt: String(row.updated_at),
  }));
}

export async function deleteHistory(id: string): Promise<void> {
  const { error } = await client().from("cv_history").delete().eq("id", id);
  if (error) throw error;
}
