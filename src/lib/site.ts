export const site = {
  name: "Build CV",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://buildcvonline.com",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "adityakaundal28@gmail.com",
  description:
    "Free online CV builder with AI. Make a CV in minutes, or upload a PDF or Word resume to edit, score and rewrite it. ATS-friendly templates, no watermark.",
  nav: [
    { href: "/", label: "Home" },
    { href: "/templates", label: "Templates" },
    { href: "/examples", label: "CV examples" },
    { href: "/advice", label: "Advice" },
    { href: "/fix", label: "Fix my CV" },
  ],
} as const;
