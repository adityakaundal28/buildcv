"use client";

import { Moon, Sun } from "lucide-react";
import { useLayoutEffect } from "react";
import { THEME_KEY } from "@/lib/theme";

type Theme = "light" | "dark";

/** Light is the default. Dark applies only once the visitor has chosen it. */
function preferredTheme(): Theme {
  try {
    return window.localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

/**
 * Switches the site between light and dark. The theme lives on <html data-theme>,
 * set before first paint by the script in the root layout, so this button needs no state.
 */
export function ThemeToggle() {
  // React resets <html> attributes on the development remount. This puts the theme back.
  useLayoutEffect(() => {
    document.documentElement.setAttribute("data-theme", preferredTheme());
  }, []);

  function toggle() {
    const next: Theme = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // The choice still applies to this page view.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark mode"
      title="Switch between light and dark mode"
      className="rounded-lg border-2 border-line p-2 text-ink hover:border-ink-soft hover:bg-desk-deep"
    >
      <Moon size={18} aria-hidden="true" className="dark:hidden" />
      <Sun size={18} aria-hidden="true" className="hidden dark:block" />
    </button>
  );
}
