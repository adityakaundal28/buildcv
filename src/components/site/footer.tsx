import Link from "next/link";
import { Logo } from "./header";

const columns = [
  {
    title: "Make a CV",
    links: [
      { href: "/builder", label: "Build my CV" },
      { href: "/fix", label: "Fix my CV" },
      { href: "/templates", label: "Templates" },
      { href: "/examples", label: "CV examples" },
    ],
  },
  {
    title: "Learn",
    links: [
      { href: "/how-to-use", label: "How to use" },
      { href: "/advice", label: "CV advice" },
      { href: "/cover-letter", label: "Cover letters" },
      { href: "/#questions", label: "Questions" },
    ],
  },
  {
    title: "Build CV",
    links: [
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
      { href: "/cookies", label: "Cookies" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-footer text-white dark:border-t dark:border-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Logo onDark />
          <p className="mt-4 max-w-xs text-[0.95rem] text-white/75">
            Free to build, fix and download. No watermark, and no account needed to get your file.
          </p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="font-sans text-[0.95rem] font-semibold tracking-normal">{column.title}</h2>
            <ul className="mt-3 space-y-2 text-[0.95rem] text-white/75">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-white hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
