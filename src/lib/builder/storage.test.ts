import { sampleCv } from "@/lib/cv/sample";
import { defaultSettings } from "@/lib/cv/schema";
import { DRAFT_KEY, emptyDraft, loadDraft, parseDraft, saveDraft } from "./storage";

describe("draft storage", () => {
  beforeEach(() => window.localStorage.clear());

  it("round-trips a draft through localStorage", () => {
    const draft = { cv: sampleCv, settings: { ...defaultSettings, templateId: "slate" }, step: 3 };
    expect(saveDraft(draft)).toBe(true);
    expect(loadDraft()).toEqual(draft);
  });

  it("returns a fresh draft when nothing is stored", () => {
    expect(loadDraft()).toEqual(emptyDraft());
  });

  it("returns a fresh draft for corrupt or invalid data", () => {
    expect(parseDraft("{not json")).toEqual(emptyDraft());
    expect(parseDraft(JSON.stringify({ cv: { basics: {} }, settings: {} }))).toEqual(emptyDraft());
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ cv: 5 }));
    expect(loadDraft()).toEqual(emptyDraft());
  });
});
