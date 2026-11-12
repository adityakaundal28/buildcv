export const site = {
  name: "Build CV",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://buildcvonline.com",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "hello@buildcvonline.com",
  description:
    "Build a professional, ATS-friendly CV in minutes, or upload your current CV and have it scored and rewritten. Free to build, fix and download.",
  nav: [
    { href: "/", label: "Home" },
    { href: "/templates", label: "Templates" },
    { href: "/examples", label: "CV examples" },
    { href: "/advice", label: "Advice" },
    { href: "/fix", label: "Fix my CV" },
  ],
} as const;
