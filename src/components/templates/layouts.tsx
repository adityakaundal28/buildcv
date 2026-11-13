import type { CvDocument } from "@/lib/cv/schema";
import { ContactLine, MainSections, Section, SkillsList, contactItems } from "./parts";

export interface TemplateProps {
  cv: CvDocument;
}

function Photo({ cv }: TemplateProps) {
  if (!cv.basics.photoUrl) return null;
  // A data URL the user supplied; next/image cannot optimise it and the PDF renderer has no network.
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="cv-photo" src={cv.basics.photoUrl} alt="" />;
}

function Header({ cv, contact = true }: TemplateProps & { contact?: boolean }) {
  return (
    <header className="cv-header">
      <Photo cv={cv} />
      <div className="cv-header-text">
        <h1 className="cv-name">{cv.basics.fullName || "Your name"}</h1>
        {cv.basics.headline && <p className="cv-headline">{cv.basics.headline}</p>}
        {contact && <ContactLine cv={cv} />}
      </div>
    </header>
  );
}

/** One column, top to bottom. The class name selects the visual style. */
function singleColumn(className: string) {
  return function SingleColumnTemplate({ cv }: TemplateProps) {
    return (
      <div className={`cv-single ${className}`}>
        <Header cv={cv} />
        <div className="cv-body">
          <MainSections cv={cv} />
        </div>
      </div>
    );
  };
}

/**
 * Two columns. The main column comes first in the DOM so a parser reading
 * top to bottom gets name, profile and experience before the side panel;
 * CSS places the panel on the left or right.
 */
function twoColumn(className: string) {
  return function TwoColumnTemplate({ cv }: TemplateProps) {
    return (
      <div className={`cv-two ${className}`}>
        <div className="cv-main">
          <Header cv={cv} contact={false} />
          <MainSections cv={cv} skip={["skills", "languages", "certifications"]} />
        </div>
        <aside className="cv-side">
          {contactItems(cv).length > 0 && (
            <Section title="Contact">
              <ContactLine cv={cv} />
            </Section>
          )}
          {cv.skills.length > 0 && (
            <Section title="Skills">
              <SkillsList skills={cv.skills} />
            </Section>
          )}
          {cv.languages.length > 0 && (
            <Section title="Languages">
              <ul className="cv-plain-list">
                {cv.languages.map((lang) => (
                  <li key={lang.id}>{lang.level ? `${lang.name} (${lang.level})` : lang.name}</li>
                ))}
              </ul>
            </Section>
          )}
          {cv.certifications.length > 0 && (
            <Section title="Certifications">
              <ul className="cv-plain-list">
                {cv.certifications.map((cert) => (
                  <li key={cert.id}>{[cert.name, cert.year].filter(Boolean).join(", ")}</li>
                ))}
              </ul>
            </Section>
          )}
        </aside>
      </div>
    );
  };
}

export const LedgerTemplate = singleColumn("cv-ledger");
export const QuietTemplate = singleColumn("cv-quiet");
export const BannerTemplate = singleColumn("cv-banner");
export const MarlowTemplate = singleColumn("cv-marlow");
export const CompactTemplate = singleColumn("cv-compact");
export const HarbourTemplate = twoColumn("cv-harbour");
export const SlateTemplate = twoColumn("cv-slate");
export const MarginTemplate = twoColumn("cv-margin");

// Single column
export const MeridianTemplate = singleColumn("cv-meridian");
export const PinnacleTemplate = singleColumn("cv-pinnacle");
export const ChapterTemplate = singleColumn("cv-chapter");
export const RibbonTemplate = singleColumn("cv-ribbon");
export const TimelineTemplate = singleColumn("cv-timeline");
export const BoxedTemplate = singleColumn("cv-boxed");
// Two columns
export const CoastalTemplate = twoColumn("cv-coastal");
export const NordicTemplate = twoColumn("cv-nordic");
export const OxfordTemplate = twoColumn("cv-oxford");
export const PrismTemplate = twoColumn("cv-prism");
