"use client";

import { History, LogOut, UserRound } from "lucide-react";
import { ButtonLink, buttonClass } from "@/components/ui/button";
import { authConfigured, getSupabase } from "@/lib/supabase/client";
import { useSession } from "@/lib/supabase/use-session";
import { cn } from "@/lib/utils";

/** Header account button: "Sign in" for visitors, "Sign out" once signed in. */
export function AuthButton() {
  const { user, ready } = useSession();

  if (authConfigured && ready && user) {
    return (
      <>
        <ButtonLink href="/history" variant="secondary" aria-label="Your history" className="px-2.5 sm:px-4">
          <History size={18} aria-hidden="true" className="sm:hidden" />
          <span className="hidden sm:inline">History</span>
        </ButtonLink>
        <button
          type="button"
          onClick={() => void getSupabase()?.auth.signOut()}
          title={user.email ? `Signed in as ${user.email}. Click to sign out.` : "Sign out"}
          aria-label="Sign out"
          className={buttonClass("secondary", "md", "px-2.5 sm:px-4")}
        >
          <LogOut size={18} aria-hidden="true" className="sm:hidden" />
          <span className="hidden sm:inline">Sign out</span>
        </button>
      </>
    );
  }

  return (
    <ButtonLink
      href="/signin"
      aria-label="Sign in or sign up"
      // Hidden until the stored session is checked, so a signed-in visitor never sees "Sign in" flash up.
      className={cn("px-2.5 sm:px-4", authConfigured && !ready && "invisible")}
    >
      <UserRound size={18} aria-hidden="true" className="sm:hidden" />
      <span className="hidden sm:inline">Sign in</span>
    </ButtonLink>
  );
}
