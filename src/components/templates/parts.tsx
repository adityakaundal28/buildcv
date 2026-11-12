import type { ReactNode } from "react";
import type { CvDocument, CvEducation, CvExperience } from "@/lib/cv/schema";

export function dateRange(start: string, end: string, current = false): string {
  const finish = current ? "Present" : end;
  if (start && finish) return `${start} to ${finish}`;
  return start || finish;
}

export function contactItems(cv: CvDocument): string[] {
  const { email, phone, location, links } = cv.basics;
  return [email, phone, location, ...links.map((link) => link.url)].filter(Boolean);
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="cv-section">
      <h2 className="cv-section-title">{title}</h2>
      <div>{children}</div>
    </section>
  );
}

export function ContactLine({ cv }: { cv: CvDocument }) {
  const items = contactItems(cv);
  if (items.length === 0) return null;
  return (
    <p className="cv-contact">
      {items.map((item) => (
        <span key={item}>{item}</span>
      ))}
    </p>
  );
}

export function ExperienceEntry({ item }: { item: CvExperience }) {
  const sub = [item.company, item.location].filter(Boolean).join(", ");
  const bullets = item.bullets.filter((bullet) => bullet.trim());
  return (
    <div className="cv-entry">
      <div className="cv-entry-head">
        <h3 className="cv-entry-title">{item.role}</h3>
        <span className="cv-dates">{dateRange(item.start, item.end, item.current)}</span>
      </div>
      {sub && <p className="cv-entry-sub">{sub}</p>}
      {bullets.length > 0 && (
        <ul className="cv-bullets">
          {bullets.map((bullet, index) => (
            <li key={index}>{bullet}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function EducationEntry({ item }: { item: CvEducation }) {
  const sub = [item.institution, item.location].filter(Boolean).join(", ");
  return (
    <div className="cv-entry">
      <div className="cv-entry-head">
        <h3 className="cv-entry-title">{item.qualification}</h3>
        <span className="cv-dates">{dateRange(item.start, item.end)}</span>
      </div>
      {sub && <p className="cv-entry-sub">{sub}</p>}
      {item.details && <p>{item.details}</p>}
    </div>
  );
}

export function SkillsList({ skills }: { skills: string[] }) {
  return (
    <ul className="cv-inline-list">
      {skills.map((skill) => (
        <li key={skill}>{skill}</li>
      ))}
    </ul>
  );
}

/** Sections shared by every template, in standard ATS heading names. */
export function MainSections({ cv, skip = [] }: { cv: CvDocument; skip?: string[] }) {
  const show = (key: string) => !skip.includes(key);
  return (
    <>
      {show("summary") && cv.summary && (
        <Section title="Profile">
          <p>{cv.summary}</p>
        </Section>
      )}
      {show("experience") && cv.experience.length > 0 && (
        <Section title="Work Experience">
          {cv.experience.map((item) => (
            <ExperienceEntry key={item.id} item={item} />
          ))}
        </Section>
      )}
      {show("education") && cv.education.length > 0 && (
        <Section title="Education">
          {cv.education.map((item) => (
            <EducationEntry key={item.id} item={item} />
          ))}
        </Section>
      )}
      {show("skills") && cv.skills.length > 0 && (
        <Section title="Skills">
          <SkillsList skills={cv.skills} />
        </Section>
      )}
      {show("certifications") && cv.certifications.length > 0 && (
        <Section title="Certifications">
          <ul className="cv-plain-list">
            {cv.certifications.map((cert) => (
              <li key={cert.id}>{[cert.name, cert.issuer, cert.year].filter(Boolean).join(", ")}</li>
            ))}
          </ul>
        </Section>
      )}
      {show("languages") && cv.languages.length > 0 && (
        <Section title="Languages">
          <ul className="cv-plain-list">
            {cv.languages.map((lang) => (
              <li key={lang.id}>{lang.level ? `${lang.name} (${lang.level})` : lang.name}</li>
            ))}
          </ul>
        </Section>
      )}
      {cv.custom.map(
        (section) =>
          section.items.length > 0 && (
            <Section key={section.id} title={section.title}>
              <ul className="cv-bullets">
                {section.items.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </Section>
          ),
      )}
    </>
  );
}
