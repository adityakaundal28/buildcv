import { sampleCv } from "@/lib/cv/sample";
import { emptyCv, type CvDocument } from "@/lib/cv/schema";
import { hasMetric, scoreCv, startsWithActionVerb, weakOpener } from "./index";

function category(cv: CvDocument, id: string) {
  const found = scoreCv(cv).categories.find((item) => item.id === id);
  if (!found) throw new Error(`no category ${id}`);
  return found;
}

describe("scoreCv", () => {
  it("category maximums add up to 100", () => {
    const max = scoreCv(sampleCv).categories.reduce((sum, item) => sum + item.max, 0);
    expect(max).toBe(100);
  });

  it("gives an empty CV a very low score and never goes below zero", () => {
    const score = scoreCv(emptyCv());
    expect(score.total).toBeLessThan(15);
    score.categories.forEach((item) => expect(item.score).toBeGreaterThanOrEqual(0));
  });

  it("scores the strong sample CV highly", () => {
    expect(scoreCv(sampleCv).total).toBeGreaterThanOrEqual(85);
  });

  it("is deterministic", () => {
    expect(scoreCv(sampleCv)).toEqual(scoreCv(sampleCv));
  });

  it("penalises duty-phrase bullets and explains why", () => {
    const weak: CvDocument = {
      ...sampleCv,
      experience: [
        {
          ...sampleCv.experience[0],
          bullets: ["Responsible for the support team", "Helped with customer complaints", "Worked on rota planning"],
        },
      ],
    };
    const strong = category(sampleCv, "bullets");
    const result = category(weak, "bullets");
    expect(result.score).toBeLessThan(strong.score);
    expect(result.findings.some((finding) => !finding.ok && finding.text.includes("responsible for"))).toBe(true);
  });

  it("gives no metrics credit for unfilled placeholders and flags them", () => {
    const cv: CvDocument = {
      ...sampleCv,
      experience: [{ ...sampleCv.experience[0], bullets: ["Led a team of [add number] advisers", "Ran daily stand-ups"] }],
    };
    expect(category(cv, "metrics").score).toBe(0);
    expect(category(cv, "consistency").findings.some((finding) => !finding.ok && finding.text.includes("placeholder"))).toBe(
      true,
    );
  });

  it("flags mixed date formats", () => {
    const cv: CvDocument = {
      ...sampleCv,
      experience: [
        { ...sampleCv.experience[0], start: "March 2022" },
        { ...sampleCv.experience[1], start: "06/2019", end: "02/2022" },
      ],
    };
    expect(category(cv, "consistency").findings.some((finding) => !finding.ok && finding.text.includes("formats"))).toBe(true);
  });

  it("flags an invalid email", () => {
    const cv: CvDocument = { ...sampleCv, basics: { ...sampleCv.basics, email: "amara at example" } };
    expect(category(cv, "contact").score).toBe(7);
  });
});

describe("bullet helpers", () => {
  it("recognises action verbs regardless of case and punctuation", () => {
    expect(startsWithActionVerb("Led a team")).toBe(true);
    expect(startsWithActionVerb("  reduced costs")).toBe(true);
    expect(startsWithActionVerb("Responsible for a team")).toBe(false);
    expect(startsWithActionVerb("")).toBe(false);
  });

  it("finds weak openers", () => {
    expect(weakOpener("Responsible for stock")).toBe("responsible for");
    expect(weakOpener("Ran stock checks")).toBeUndefined();
  });

  it("detects metrics", () => {
    expect(hasMetric("Cut costs by 12%")).toBe(true);
    expect(hasMetric("Cut costs")).toBe(false);
    expect(hasMetric("Led [add number] people")).toBe(false);
  });
});
