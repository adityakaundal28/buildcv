"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Main navigation as pill buttons in the site's marker-and-ink style. The page you are on
 * is filled with the yellow marker. On a phone the row scrolls sideways instead of wrapping.
 */
export function SiteNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="order-3 min-w-0 basis-full md:order-none md:basis-auto">
      <ul
        className={cn(
          "-mx-4 flex items-center gap-2 overflow-x-auto px-4 py-1 sm:-mx-6 sm:px-6",
          // Hide the scrollbar and fade the right edge so it is clear there is more to swipe to.
          "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden [mask-image:linear-gradient(to_right,#000_90%,transparent)]",
          "md:mx-0 md:overflow-visible md:px-0 md:py-0 md:[mask-image:none]",
        )}
      >
        {site.nav.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex items-center whitespace-nowrap rounded-full border-2 px-3.5 py-1.5 text-sm font-semibold transition-colors sm:text-[0.95rem]",
                  active
                    ? "border-ink bg-marker text-on-marker shadow-[2px_2px_0_var(--ink)]"
                    : "border-line bg-paper text-ink hover:border-ink hover:bg-desk-deep",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
        {/* The header button for this page is hidden on phones, so it joins the pills there. */}
        <li className="shrink-0 sm:hidden">
          <Link
            href="/how-to-use"
            aria-current={pathname === "/how-to-use" ? "page" : undefined}
            className={cn(
              "inline-flex items-center whitespace-nowrap rounded-full border-2 px-3.5 py-1.5 text-sm font-semibold transition-colors",
              pathname === "/how-to-use"
                ? "border-ink bg-marker text-on-marker shadow-[2px_2px_0_var(--ink)]"
                : "border-line bg-paper text-ink hover:border-ink hover:bg-desk-deep",
            )}
          >
            How to use
          </Link>
        </li>
      </ul>
    </nav>
  );
}
