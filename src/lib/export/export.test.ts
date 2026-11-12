/** @jest-environment node */
import { sampleCv } from "@/lib/cv/sample";
import { defaultSettings } from "@/lib/cv/schema";
import { exportFilename, exportRequestSchema } from "@/server/services/export-service";
import { renderCvDocx } from "./docx";
import { renderCvHtml } from "./html";
import { renderCvText } from "./text";

describe("renderCvText", () => {
  const text = renderCvText(sampleCv);

  it("includes every fact from the CV", () => {
    expect(text).toContain("Amara Okafor");
    expect(text).toContain("amara.okafor@example.com");
    expect(text).toContain("Mar 2022 to Present");
    sampleCv.experience.forEach((job) => job.bullets.forEach((bullet) => expect(text).toContain(`- ${bullet}`)));
    sampleCv.skills.forEach((skill) => expect(text).toContain(skill));
  });

  it("uses standard section headings", () => {
    ["PROFILE", "WORK EXPERIENCE", "EDUCATION", "SKILLS"].forEach((heading) => expect(text).toContain(heading));
  });
});

describe("renderCvDocx", () => {
  it("produces a zip-based .docx file", async () => {
    const buffer = await renderCvDocx(sampleCv, defaultSettings);
    expect(buffer.subarray(0, 2).toString("latin1")).toBe("PK");
    expect(buffer.length).toBeGreaterThan(2000);
  });
});

describe("renderCvHtml", () => {
  it("renders real text and escapes markup in user content", async () => {
    const html = await renderCvHtml(
      { ...sampleCv, summary: "<script>alert(1)</script>", basics: { ...sampleCv.basics, fullName: "A </title><b>" } },
      defaultSettings,
    );
    expect(html).toContain("Work Experience");
    expect(html).not.toContain("<script>alert(1)</script>");
    expect(html).not.toContain("</title><b>");
    expect(html).toContain("--u: 1px");
  });
});

describe("export request validation", () => {
  it("accepts a valid request and applies setting defaults", () => {
    const parsed = exportRequestSchema.parse({ cv: sampleCv, settings: {} });
    expect(parsed.settings.templateId).toBe("ledger");
  });

  it("rejects a remote photo URL", () => {
    const result = exportRequestSchema.safeParse({
      cv: { ...sampleCv, basics: { ...sampleCv.basics, photoUrl: "http://169.254.169.254/latest" } },
      settings: {},
    });
    expect(result.success).toBe(false);
  });

  it("rejects a missing CV", () => {
    expect(exportRequestSchema.safeParse({ settings: {} }).success).toBe(false);
  });
});

describe("exportFilename", () => {
  it("builds a safe ASCII file name", () => {
    expect(exportFilename("Amara Okafor", "pdf")).toBe("Amara-Okafor-CV.pdf");
    expect(exportFilename('Zoë "../" O\'Neil\r\n', "docx")).toBe("Zoe-O-Neil-CV.docx");
    expect(exportFilename("", "txt")).toBe("CV.txt");
  });
});
