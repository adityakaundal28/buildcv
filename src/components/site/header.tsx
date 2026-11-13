import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { AuthButton } from "./auth-button";
import { SiteNav } from "./site-nav";
import { ThemeToggle } from "./theme-toggle";

export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <Link
      href="/"
      className={`flex items-center gap-2 font-display text-xl font-bold tracking-tight ${onDark ? "text-white" : "text-ink"}`}
    >
      <svg width="26" height="30" viewBox="0 0 26 30" aria-hidden="true">
        <path
          d="M2 1h15l7 7v21H2z"
          fill={onDark ? "none" : "var(--paper)"}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M7 12h12M7 17h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M7 22.5h7" stroke="var(--marker-deep)" strokeWidth="4" strokeLinecap="round" />
      </svg>
      Build CV
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-desk">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6 md:gap-x-8">
        <Logo />
        <SiteNav />
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <div
            role="status"
            aria-label="AI assistant, coming soon"
            title="AI assistant is coming soon"
            className="flex cursor-not-allowed select-none items-center gap-1.5 rounded-lg border-2 border-dashed border-line px-2 py-1.5 text-sm font-medium text-ink/60 sm:gap-2 sm:px-3 sm:text-[0.95rem]"
          >
            <span aria-hidden="true">✨</span>
            <span className="hidden sm:inline">AI Assistant</span>
            <span className="rounded-full bg-desk-deep px-1.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide sm:px-2 sm:text-xs">
              Soon
            </span>
          </div>
          <ButtonLink href="/how-to-use" variant="secondary" className="hidden sm:inline-flex">
            How to use
          </ButtonLink>
          <AuthButton />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
