import type { CvDocument } from "@/lib/cv/schema";

function range(start: string, end: string, current = false): string {
  const finish = current ? "Present" : end;
  return start && finish ? `${start} to ${finish}` : start || finish;
}

function heading(title: string): string[] {
  return ["", title.toUpperCase(), "-".repeat(title.length)];
}

/** Plain-text CV for pasting into application forms. */
export function renderCvText(cv: CvDocument): string {
  const { basics } = cv;
  const lines: string[] = [basics.fullName];
  if (basics.headline) lines.push(basics.headline);
  const contact = [basics.email, basics.phone, basics.location, ...basics.links.map((link) => link.url)].filter(Boolean);
  if (contact.length) lines.push(contact.join(" | "));

  if (cv.summary) lines.push(...heading("Profile"), cv.summary);

  if (cv.experience.length) {
    lines.push(...heading("Work Experience"));
    cv.experience.forEach((job, index) => {
      if (index > 0) lines.push("");
      lines.push([job.role, job.company, job.location].filter(Boolean).join(", "));
      const dates = range(job.start, job.end, job.current);
      if (dates) lines.push(dates);
      job.bullets.filter(Boolean).forEach((bullet) => lines.push(`- ${bullet}`));
    });
  }

  if (cv.education.length) {
    lines.push(...heading("Education"));
    cv.education.forEach((item, index) => {
      if (index > 0) lines.push("");
      lines.push([item.qualification, item.institution, item.location].filter(Boolean).join(", "));
      const dates = range(item.start, item.end);
      if (dates) lines.push(dates);
      if (item.details) lines.push(item.details);
    });
  }

  if (cv.skills.length) lines.push(...heading("Skills"), cv.skills.join(", "));

  if (cv.certifications.length) {
    lines.push(...heading("Certifications"));
    cv.certifications.forEach((cert) => lines.push([cert.name, cert.issuer, cert.year].filter(Boolean).join(", ")));
  }

  if (cv.languages.length) {
    lines.push(...heading("Languages"));
    cv.languages.forEach((lang) => lines.push(lang.level ? `${lang.name} (${lang.level})` : lang.name));
  }

  cv.custom.forEach((section) => {
    if (!section.items.length) return;
    lines.push(...heading(section.title));
    section.items.forEach((item) => lines.push(`- ${item}`));
  });

  return `${lines.join("\n").trim()}\n`;
}
