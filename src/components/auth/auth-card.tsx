"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import {
  USERNAME_PATTERN,
  errorMessage,
  isUsernameAvailable,
  loadProfile,
  setUsername,
  type Profile,
} from "@/lib/supabase/cloud";
import { authConfigured, getSupabase } from "@/lib/supabase/client";
import { useSession } from "@/lib/supabase/use-session";
import { cn } from "@/lib/utils";

type Mode = "signin" | "signup";

const copy: Record<Mode, { title: string; intro: string; submit: string; google: string }> = {
  signin: {
    title: "Sign in",
    intro: "Welcome back. Sign in to pick up your CV and your 7-day streak.",
    submit: "Sign in",
    google: "Continue with Google",
  },
  signup: {
    title: "Create your account",
    intro: "Sign up to save your CVs and keep your 7-day streak going every day.",
    submit: "Create account",
    google: "Sign up with Google",
  },
};

const MIN_PASSWORD = 8;
const input =
  "mt-1 w-full rounded-lg border-2 border-line bg-paper px-3 py-2.5 text-ink disabled:cursor-not-allowed disabled:bg-desk-deep disabled:text-ink-soft";
const secondaryButton =
  "w-full rounded-lg border-2 border-ink bg-paper px-4 py-2.5 font-semibold text-ink hover:bg-desk disabled:cursor-not-allowed disabled:border-line disabled:bg-desk-deep disabled:text-ink-soft";
const primaryButton =
  "w-full rounded-lg border-2 border-ink bg-marker px-4 py-3 font-semibold text-on-marker shadow-[3px_3px_0_var(--ink)] hover:bg-marker-deep disabled:cursor-not-allowed disabled:border-line disabled:bg-desk-deep disabled:text-ink-soft disabled:shadow-none";
const USERNAME_RULE = "3 to 20 letters, numbers or underscores. It must be unique.";

/** Shown instead of the form once someone is signed in: who they are, and a way to change the username. */
function AccountPanel({ email, onSignOut }: { email: string | undefined; onSignOut: () => void }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    void loadProfile().then((loaded) => {
      if (!active || !loaded) return;
      setProfile(loaded);
      setName(loaded.username);
    });
    return () => {
      active = false;
    };
  }, []);

  async function save(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSaved(false);
    if (!USERNAME_PATTERN.test(name.trim())) {
      setError(`Username: ${USERNAME_RULE}`);
      return;
    }
    setBusy(true);
    try {
      const username = await setUsername(name);
      setProfile((current) => ({ username, fullName: current?.fullName ?? null }));
      setName(username);
      setSaved(true);
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1 className="text-3xl font-extrabold">You are signed in</h1>
      <p className="mt-2 break-words text-ink-soft">
        {profile?.fullName ? `${profile.fullName}. ` : ""}
        {email}
      </p>

      {profile && (
        <form className="mt-5" onSubmit={(event) => void save(event)} aria-label="Change username">
          <label htmlFor="account-username" className="font-semibold">
            Username
          </label>
          <div className="mt-1 flex gap-2">
            <input
              id="account-username"
              type="text"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setSaved(false);
              }}
              maxLength={20}
              autoComplete="username"
              spellCheck={false}
              disabled={busy}
              aria-describedby="account-username-rule"
              className="min-w-0 flex-1 rounded-lg border-2 border-line bg-paper px-3 py-2 text-ink disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={busy || name.trim() === profile.username}
              className="rounded-lg border-2 border-ink bg-marker px-4 py-2 font-semibold text-on-marker hover:bg-marker-deep disabled:cursor-not-allowed disabled:border-line disabled:bg-desk-deep disabled:text-ink-soft"
            >
              {busy ? "Saving…" : "Save"}
            </button>
          </div>
          <p id="account-username-rule" className="mt-1 text-sm text-ink-soft">
            {USERNAME_RULE}
          </p>
          {error && (
            <p role="alert" className="mt-2 text-sm font-medium text-pen">
              {error}
            </p>
          )}
          {saved && (
            <p role="status" className="mt-2 text-sm font-medium text-ok">
              Username saved.
            </p>
          )}
        </form>
      )}

      <div className="mt-5 space-y-3">
        <Link href="/builder" className={cn(primaryButton, "block text-center")}>
          Go to the builder
        </Link>
        <button type="button" onClick={onSignOut} className={secondaryButton}>
          Sign out
        </button>
      </div>
    </>
  );
}

/**
 * The sign-in and sign-up screens. With Supabase keys in .env.local they work for real; without
 * them every control is disabled and the page says so, rather than pretending to create an account.
 */
export function AuthCard({ mode }: { mode: Mode }) {
  const text = copy[mode];
  const router = useRouter();
  const { user, ready } = useSession();
  const [username, setUsernameValue] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const live = authConfigured;

  const tab = (target: Mode, href: string, label: string) => (
    <Link
      href={href}
      aria-current={mode === target ? "page" : undefined}
      className={cn(
        "flex-1 rounded-full border-2 px-4 py-2 text-center font-semibold transition-colors",
        mode === target
          ? "border-ink bg-marker text-on-marker shadow-[2px_2px_0_var(--ink)]"
          : "border-line bg-paper text-ink hover:border-ink",
      )}
    >
      {label}
    </Link>
  );

  async function submit(event: FormEvent) {
    event.preventDefault();
    const supabase = getSupabase();
    if (!supabase) return;
    setError("");
    setNotice("");
    if (mode === "signup" && !USERNAME_PATTERN.test(username.trim())) {
      setError(`Username: ${USERNAME_RULE}`);
      return;
    }
    if (password.length < MIN_PASSWORD) {
      setError(`Use a password of at least ${MIN_PASSWORD} characters.`);
      return;
    }
    setBusy(true);
    try {
      if (mode === "signup") {
        const wanted = username.trim();
        if (!(await isUsernameAvailable(wanted))) {
          setError("That username is taken. Please choose another.");
          return;
        }
        const { data, error: failure } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: window.location.origin, data: { username: wanted } },
        });
        if (failure) throw failure;
        if (data.session) router.push("/");
        // With email confirmation switched on there is no session until the link in the email is opened.
        else setNotice("Check your email for a confirmation link, then come back and sign in.");
      } else {
        const { error: failure } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (failure) throw failure;
        router.push("/");
      }
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    const supabase = getSupabase();
    if (!supabase) return;
    setError("");
    const { error: failure } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (failure) setError(failure.message);
  }

  async function signOut() {
    await getSupabase()?.auth.signOut();
    setNotice("");
  }

  return (
    <div className="mx-auto max-w-md px-5 py-12">
      <div className="flex gap-2">
        {tab("signin", "/signin", "Sign in")}
        {tab("signup", "/signup", "Sign up")}
      </div>

      <div className="mt-6 rounded-xl border-2 border-ink bg-paper p-5 shadow-[4px_4px_0_var(--ink)] sm:p-6">
        {live && ready && user ? (
          <AccountPanel email={user.email} onSignOut={() => void signOut()} />
        ) : (
          <>
            <h1 className="text-3xl font-extrabold">{text.title}</h1>
            <p className="mt-2 text-ink-soft">{text.intro}</p>

            {!live && (
              <p
                role="status"
                className="mt-4 flex items-start gap-2 rounded-lg border-2 border-dashed border-line bg-desk p-3 text-sm font-semibold"
              >
                <Lock size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
                Accounts are not open yet. Coming soon. Your CV and streak are still saved in this browser.
              </p>
            )}

            <form className="mt-5 space-y-4" aria-label={text.title} onSubmit={(event) => void submit(event)}>
              <button type="button" disabled={!live || busy} onClick={() => void google()} className={secondaryButton}>
                {text.google}
              </button>
              {mode === "signup" && (
                <p className="-mt-2 text-center text-xs text-ink-soft">
                  With Google, your name is saved and a username is made for you. You can change it later.
                </p>
              )}
              <p className="text-center text-sm text-ink-soft" aria-hidden="true">
                or use your email
              </p>
              {mode === "signup" && (
                <div>
                  <label htmlFor="signup-username" className="font-semibold">
                    Username
                  </label>
                  <input
                    id="signup-username"
                    type="text"
                    required
                    minLength={3}
                    maxLength={20}
                    pattern="[A-Za-z0-9_]{3,20}"
                    autoComplete="username"
                    spellCheck={false}
                    disabled={!live || busy}
                    value={username}
                    onChange={(event) => setUsernameValue(event.target.value)}
                    aria-describedby="signup-username-rule"
                    placeholder="for example sam_k"
                    className={input}
                  />
                  <p id="signup-username-rule" className="mt-1 text-sm text-ink-soft">
                    {USERNAME_RULE}
                  </p>
                </div>
              )}
              <div>
                <label htmlFor={`${mode}-email`} className="font-semibold">
                  Email
                </label>
                <input
                  id={`${mode}-email`}
                  type="email"
                  required
                  autoComplete="email"
                  disabled={!live || busy}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className={input}
                />
              </div>
              <div>
                <label htmlFor={`${mode}-password`} className="font-semibold">
                  Password
                </label>
                <input
                  id={`${mode}-password`}
                  type="password"
                  required
                  minLength={MIN_PASSWORD}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  disabled={!live || busy}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  className={input}
                />
              </div>
              {error && (
                <p role="alert" className="rounded-lg border-2 border-pen p-3 text-sm font-medium text-pen">
                  {error}
                </p>
              )}
              {notice && (
                <p role="status" className="rounded-lg border-2 border-ok p-3 text-sm font-medium text-ok">
                  {notice}
                </p>
              )}
              <button type="submit" disabled={!live || busy} className={primaryButton}>
                {busy ? "Please wait…" : text.submit}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
