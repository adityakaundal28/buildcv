import Link from "next/link";
import { site } from "@/lib/site";
import { ButtonLink } from "@/components/ui/button";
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
      <div className="flex flex-wrap items-center gap-x-8 gap-y-2 px-4 py-3 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="order-3 w-full md:order-none md:w-auto">
          <ul className="-mx-2 flex flex-wrap items-center gap-x-1 text-[0.95rem] font-medium">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="block rounded-md px-2 py-1.5 hover:bg-desk-deep">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <ButtonLink href="/how-to-use" variant="secondary">
            How to use
          </ButtonLink>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
