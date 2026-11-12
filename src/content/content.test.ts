/** @jest-environment node */
import { templateIds } from "@/components/templates/registry";
import { examples } from "@/content/examples";
import { bulletGroupsForRole, bulletSuggestions } from "@/content/suggestions";
import { articles, getPage } from "@/lib/content";
import { scoreCv } from "@/lib/scoring";

describe("example CVs", () => {
  it("has between 15 and 20 examples with unique slugs", () => {
    expect(examples.length).toBeGreaterThanOrEqual(15);
    expect(examples.length).toBeLessThanOrEqual(20);
    expect(new Set(examples.map((item) => item.slug)).size).toBe(examples.length);
  });

  it.each(examples.map((item) => [item.slug, item] as const))("%s uses a real template and scores well", (_, item) => {
    expect(templateIds).toContain(item.templateId);
    expect(item.tips.length).toBeGreaterThanOrEqual(3);
    // Our own examples should pass our own checklist.
    expect(scoreCv(item.cv).total).toBeGreaterThanOrEqual(80);
  });

  it("only uses reserved example contact details", () => {
    for (const item of examples) {
      expect(item.cv.basics.email).toMatch(/@example\.com$/);
      expect(item.cv.basics.phone).toMatch(/^07700 900\d{3}$/);
    }
  });
});

describe("advice and pages", () => {
  it("has the five starter articles, newest first", () => {
    expect(articles).toHaveLength(5);
    const dates = articles.map((article) => article.published);
    expect([...dates].sort().reverse()).toEqual(dates);
    articles.forEach((article) => expect(article.html).toContain("<h2"));
  });

  it("loads every static page", () => {
    ["about", "privacy", "terms", "cookies"].forEach((slug) => expect(getPage(slug).html.length).toBeGreaterThan(200));
  });
});

describe("bullet suggestions", () => {
  it("matches a job title to its group", () => {
    expect(bulletGroupsForRole("Senior Software Engineer").map((group) => group.id)).toContain("software");
    expect(bulletGroupsForRole("Warehouse Operative")[0].id).toBe("warehouse");
  });

  it("falls back to every group for an unknown or empty title", () => {
    expect(bulletGroupsForRole("")).toHaveLength(bulletSuggestions.length);
    expect(bulletGroupsForRole("Zookeeper")).toHaveLength(bulletSuggestions.length);
  });
});
