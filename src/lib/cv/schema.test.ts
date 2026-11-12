import { sampleCv } from "./sample";
import { cvDocumentSchema, cvSettingsSchema, emptyCv } from "./schema";

describe("cvDocumentSchema", () => {
  it("accepts the sample CV unchanged", () => {
    expect(cvDocumentSchema.parse(sampleCv)).toEqual(sampleCv);
  });

  it("fills defaults for an empty CV", () => {
    const cv = emptyCv();
    expect(cv.experience).toEqual([]);
    expect(cv.skills).toEqual([]);
    expect(cv.summary).toBe("");
  });

  it("rejects over-long text", () => {
    const result = cvDocumentSchema.safeParse({ basics: { fullName: "x".repeat(121) } });
    expect(result.success).toBe(false);
  });

  it("rejects too many bullets on one job", () => {
    const result = cvDocumentSchema.safeParse({
      basics: { fullName: "A" },
      experience: [{ id: "1", role: "R", company: "C", bullets: Array.from({ length: 13 }, () => "b") }],
    });
    expect(result.success).toBe(false);
  });
});

describe("cvSettingsSchema", () => {
  it("rejects an accent that is not a hex colour", () => {
    expect(cvSettingsSchema.safeParse({ accent: "red; background:url(x)" }).success).toBe(false);
  });
});
