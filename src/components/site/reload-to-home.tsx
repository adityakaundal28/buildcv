"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * When the browser reloads the site on any page, send the visitor back to the
 * start of the home page. Drafts live in browser storage, so nothing is lost.
 * Runs once per page load; later in-app navigation is untouched.
 */
export function ReloadToHome() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const entry = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (entry?.type !== "reload") return;
    if (pathname === "/") {
      window.scrollTo(0, 0);
      if (window.location.hash) history.replaceState(null, "", "/");
    } else {
      router.replace("/");
    }
    // Only the first render after a real reload counts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
