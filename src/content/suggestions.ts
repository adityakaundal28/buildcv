/**
 * Starter wording for the builder. Gaps in square brackets are for the
 * user to fill in with their own facts; we never supply the numbers.
 */

export interface ProfileSuggestionGroup {
  id: string;
  label: string;
  profiles: string[];
}

export interface BulletSuggestionGroup {
  id: string;
  label: string;
  /** Lower-case words that, when found in a job title, select this group. */
  match: string[];
  bullets: string[];
}

export const profileSuggestions: ProfileSuggestionGroup[] = [
  {
    id: "general",
    label: "Any role",
    profiles: [
      "[Job title] with [add number] years of experience in [sector]. Known for [strength] and [strength], with recent work on [project or result]. Looking for a [target role] to [what you want to contribute].",
      "Reliable [job title] who has worked in [type of workplace] for [add number] years. Comfortable with [tool or task] and [tool or task], and trusted to [responsibility].",
    ],
  },
  {
    id: "student",
    label: "Student or graduate",
    profiles: [
      "[Degree subject] graduate from [university] with a [grade]. Built practical experience through [placement, project or part-time job], including [specific task]. Seeking a graduate role in [field].",
      "Final-year [subject] student with part-time experience in [sector]. Balanced [add number] hours of work a week with study, and led [society, project or team]. Available from [month and year].",
    ],
  },
  {
    id: "customer",
    label: "Customer service and retail",
    profiles: [
      "Customer service adviser with [add number] years in [contact centre, shop or hospitality]. Handles around [add number] contacts a day by phone, chat and email, and keeps satisfaction scores at [add number]%.",
      "Retail supervisor who has run shifts of up to [add number] staff at [store type]. Strong on stock accuracy, till procedures and coaching new starters.",
    ],
  },
  {
    id: "tech",
    label: "Software and IT",
    profiles: [
      "Software developer with [add number] years building [web, mobile or data] products in [languages]. Recently [shipped feature or system] used by [add number] people. Cares about tested, readable code.",
      "IT support technician covering [add number] users across [add number] sites. Resolves hardware, account and network issues, and documents fixes so they stay fixed.",
    ],
  },
  {
    id: "office",
    label: "Office and admin",
    profiles: [
      "Administrator with [add number] years supporting [team or department]. Manages diaries, invoices and records for [add number] colleagues, and is the person people ask when a process is unclear.",
    ],
  },
  {
    id: "teaching",
    label: "Teaching and education",
    profiles: [
      "Qualified [subject or phase] teacher with [add number] years in [school type]. Plans and teaches classes of up to [add number] pupils, with [result or progress measure] last year.",
    ],
  },
  {
    id: "health",
    label: "Health and care",
    profiles: [
      "Care assistant with [add number] years in [care home, hospital or community] settings. Supports up to [add number] residents a shift with personal care, medication prompts and accurate records.",
    ],
  },
  {
    id: "management",
    label: "Management",
    profiles: [
      "[Job title] leading a team of [add number] with a budget of [add amount]. Delivered [project or result] in [year], and has a record of developing staff into more senior roles.",
    ],
  },
];

export const bulletSuggestions: BulletSuggestionGroup[] = [
  {
    id: "customer",
    label: "Customer service",
    match: ["customer", "support", "adviser", "advisor", "call", "contact", "service"],
    bullets: [
      "Resolved around [add number] customer queries a day by phone, email and live chat.",
      "Kept a customer satisfaction score of [add number]% over [add number] months.",
      "Handled escalated complaints and closed [add number] in 10 without a manager.",
      "Trained [add number] new starters on the booking system and call standards.",
      "Suggested a change to [process] that cut repeat contacts by [add number]%.",
    ],
  },
  {
    id: "retail",
    label: "Retail and hospitality",
    match: ["retail", "sales assistant", "shop", "store", "cashier", "barista", "waiter", "waitress", "bar", "hospitality"],
    bullets: [
      "Served up to [add number] customers a shift while keeping queue times short.",
      "Processed card and cash payments with a till that balanced at close.",
      "Restocked and merchandised [department] to the weekly plan.",
      "Opened and closed the store as a keyholder [add number] days a week.",
      "Beat the monthly sales target by [add number]% in [month or quarter].",
    ],
  },
  {
    id: "software",
    label: "Software development",
    match: ["developer", "engineer", "programmer", "software", "frontend", "backend", "full stack", "full-stack"],
    bullets: [
      "Built [feature] in [language or framework], now used by [add number] users.",
      "Reduced [page load or query] time from [add number] to [add number] by [what you changed].",
      "Wrote unit and integration tests that raised coverage to [add number]%.",
      "Reviewed around [add number] pull requests a week and mentored [add number] junior developers.",
      "Migrated [system] to [platform] with no unplanned downtime.",
    ],
  },
  {
    id: "admin",
    label: "Office and admin",
    match: ["admin", "administrator", "office", "receptionist", "secretary", "assistant", "clerk", "coordinator"],
    bullets: [
      "Managed diaries and travel for [add number] senior staff.",
      "Processed [add number] invoices a month with payment runs completed on time.",
      "Organised meetings and events for up to [add number] people.",
      "Set up a shared filing system that made records findable for the whole team.",
      "Answered and directed around [add number] calls and emails a day.",
    ],
  },
  {
    id: "teaching",
    label: "Teaching",
    match: ["teacher", "teaching", "tutor", "lecturer", "classroom"],
    bullets: [
      "Planned and taught [subject] to [add number] classes across [year groups].",
      "Raised the share of pupils reaching [target grade] from [add number]% to [add number]%.",
      "Adapted lessons for pupils with additional needs, working with [add number] teaching assistants.",
      "Ran an after-school [club] attended by [add number] pupils each week.",
      "Mentored [add number] trainee teachers through their placements.",
    ],
  },
  {
    id: "project",
    label: "Project management",
    match: ["project", "programme", "program manager", "scrum", "delivery", "product"],
    bullets: [
      "Delivered [project] worth [add amount] on time and within budget.",
      "Coordinated a team of [add number] across [add number] departments.",
      "Ran weekly planning and risk reviews, clearing [add number] blockers a month.",
      "Reported progress to [add number] senior stakeholders with a one-page summary.",
      "Cut delivery time by [add number]% by [what you changed].",
    ],
  },
  {
    id: "care",
    label: "Health and care",
    match: ["care", "carer", "nurse", "nursing", "healthcare", "support worker"],
    bullets: [
      "Supported [add number] residents a shift with personal care, meals and mobility.",
      "Recorded observations and medication accurately in [system].",
      "Built trusting relationships with residents and kept families informed.",
      "Followed infection-control and safeguarding procedures on every shift.",
      "Trained [add number] new colleagues in moving and handling.",
    ],
  },
  {
    id: "warehouse",
    label: "Warehouse and driving",
    match: ["warehouse", "driver", "picker", "packer", "forklift", "logistics", "delivery driver", "stock"],
    bullets: [
      "Picked and packed around [add number] orders a shift with [add number]% accuracy.",
      "Operated [type] forklift safely with no incidents in [add number] years.",
      "Completed weekly stock checks and traced discrepancies to their source.",
      "Loaded and dispatched [add number] vehicles a day to schedule.",
      "Completed [add number] drops a day with on-time delivery of [add number]%.",
    ],
  },
  {
    id: "marketing",
    label: "Marketing",
    match: ["marketing", "social media", "content", "seo", "communications", "brand"],
    bullets: [
      "Planned and ran [add number] campaigns across email, search and social.",
      "Grew [channel] followers from [add number] to [add number] in [add number] months.",
      "Wrote [add number] articles a month, lifting organic visits by [add number]%.",
      "Managed a monthly budget of [add amount] and reported results to the team.",
      "Tested subject lines and landing pages, raising conversion by [add number]%.",
    ],
  },
  {
    id: "finance",
    label: "Finance and accounts",
    match: ["account", "finance", "bookkeeper", "payroll", "audit", "analyst"],
    bullets: [
      "Prepared monthly management accounts for [add number] cost centres.",
      "Reconciled [add number] bank and supplier accounts each month.",
      "Ran payroll for [add number] staff with no late payments.",
      "Shortened month-end close from [add number] to [add number] days.",
      "Supported the annual audit and resolved [add number] queries.",
    ],
  },
  {
    id: "manager",
    label: "Team leadership",
    match: ["manager", "supervisor", "lead", "head of", "director"],
    bullets: [
      "Led a team of [add number], covering rotas, one-to-ones and reviews.",
      "Recruited and onboarded [add number] new team members.",
      "Managed a budget of [add amount] and finished the year [add number]% under.",
      "Reduced staff turnover from [add number]% to [add number]%.",
      "Introduced [process or tool] that saved the team [add number] hours a week.",
    ],
  },
];

/** Bullet groups whose keywords appear in the job title, most specific first; falls back to all groups. */
export function bulletGroupsForRole(role: string): BulletSuggestionGroup[] {
  const lower = role.toLowerCase();
  if (!lower.trim()) return bulletSuggestions;
  const matched = bulletSuggestions.filter((group) => group.match.some((word) => lower.includes(word)));
  return matched.length > 0 ? matched : bulletSuggestions;
}
