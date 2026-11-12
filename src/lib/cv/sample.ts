import type { CvDocument } from "./schema";

/** Fictional sample person used in template previews. Not a real CV. */
export const sampleCv: CvDocument = {
  basics: {
    fullName: "Amara Okafor",
    headline: "Customer Support Team Lead",
    email: "amara.okafor@example.com",
    phone: "07700 900123",
    location: "Leeds, UK",
    links: [{ label: "LinkedIn", url: "linkedin.com/in/amara-okafor-example" }],
  },
  summary:
    "Support team lead with six years in high-volume contact centres. Coaches a team of eight advisers, keeps first-contact resolution above target, and turns recurring complaints into fixes the product team can ship.",
  experience: [
    {
      id: "exp-1",
      role: "Customer Support Team Lead",
      company: "Northway Broadband",
      location: "Leeds",
      start: "Mar 2022",
      end: "",
      current: true,
      bullets: [
        "Lead a team of 8 advisers handling around 450 phone and chat contacts a day.",
        "Raised first-contact resolution from 71% to 84% in a year by rewriting the fault-diagnosis script.",
        "Cut average new-starter ramp-up from 6 weeks to 4 with a shadowing and call-review plan.",
        "Report the top five complaint themes to the product team each month; three led to billing fixes.",
      ],
    },
    {
      id: "exp-2",
      role: "Senior Customer Adviser",
      company: "Harlow Home Insurance",
      location: "Bradford",
      start: "Jun 2019",
      end: "Feb 2022",
      current: false,
      bullets: [
        "Resolved 40 to 50 claims and policy queries a day with a 94% satisfaction score.",
        "Handled escalated complaints for the team, closing 9 in 10 without a manager.",
        "Trained 12 new advisers on the claims system and call-quality standards.",
      ],
    },
  ],
  education: [
    {
      id: "edu-1",
      qualification: "BA (Hons) Business Management, 2:1",
      institution: "University of Huddersfield",
      location: "",
      start: "2015",
      end: "2018",
      details: "",
    },
  ],
  skills: [
    "Team coaching",
    "Complaint handling",
    "Zendesk",
    "Salesforce Service Cloud",
    "Call quality review",
    "Rota planning",
    "Excel reporting",
  ],
  certifications: [
    { id: "cert-1", name: "ILM Level 3 Award in Leadership and Management", issuer: "ILM", year: "2023" },
  ],
  languages: [
    { id: "lang-1", name: "English", level: "Native" },
    { id: "lang-2", name: "French", level: "Conversational" },
  ],
  custom: [],
};
