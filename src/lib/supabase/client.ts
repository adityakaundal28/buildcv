import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// These two values are public by design: the anon key only does what your Supabase
// Row Level Security rules allow. NEXT_PUBLIC_ names must be written out in full so
// Next.js can put them into the browser bundle.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** False until both Supabase values are set in .env.local; the sign-in pages then stay in "coming soon". */
export const authConfigured = Boolean(url && anonKey);

let client: SupabaseClient | null = null;

/** The shared browser client, or null when Supabase is not configured. */
export function getSupabase(): SupabaseClient | null {
  if (!url || !anonKey) return null;
  client ??= createClient(url, anonKey);
  return client;
}
