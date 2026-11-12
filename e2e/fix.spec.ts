import { expect, test } from "@playwright/test";

const weakCv = {
  basics: { fullName: "Jordan Blake", headline: "Warehouse Supervisor", email: "jordan.blake@example.com", phone: "07700 900456" },
  summary: "Hard-working team player with five years of warehouse experience in a regional distribution centre.",
  experience: [
    {
      id: "job-1",
      role: "Warehouse Supervisor",
      company: "Calder Freight",
      start: "Mar 2021",
      current: true,
      bullets: ["Responsible for managing the warehouse team", "Helped with stock checks", "Loaded 14 trailers a shift"],
    },
  ],
  education: [{ id: "edu-1", qualification: "5 GCSEs including Maths and English", institution: "Derby Moor Academy", start: "2010", end: "2015" }],
  skills: ["Forklift", "Stock control", "Manual handling"],
};

test("upload a weak CV, review the rewrite and continue in the builder", async ({ page, request }) => {
  // Make a real PDF to upload by exporting the weak CV from the app itself.
  const exported = await request.post("/api/export/pdf", { data: { cv: weakCv, settings: {} } });
  expect(exported.ok()).toBe(true);
  const pdf = await exported.body();

  await page.goto("/");
  await page.getByRole("link", { name: "Fix my CV" }).first().click();
  await expect(page.getByRole("heading", { name: "Fix my CV" })).toBeVisible();

  // A file that is not really a PDF is refused with a clear message.
  await page.getByLabel("Choose your CV file").setInputFiles({ name: "notes.pdf", mimeType: "application/pdf", buffer: Buffer.from("just some text") });
  await expect(page.getByText("That file is not a PDF or Word")).toBeVisible();

  await page.getByLabel("Choose your CV file").setInputFiles({ name: "jordan-cv.pdf", mimeType: "application/pdf", buffer: pdf });
  await expect(page.getByRole("heading", { name: "Your CV, scored" })).toBeVisible({ timeout: 30_000 });

  const preview = page.getByRole("region", { name: "CV preview" });
  await expect(preview.getByRole("heading", { level: 1, name: "Jordan Blake" })).toBeVisible();
  await expect(preview.getByText("Responsible for managing the warehouse team")).toBeVisible();

  await page.getByRole("button", { name: "Rewrite my CV" }).click();
  await expect(page.getByText(/suggested changes?, \d+ still to review/)).toBeVisible({ timeout: 60_000 });

  // Accepting a change updates the CV; undoing it restores the original.
  await page.getByRole("button", { name: "Accept change" }).first().click();
  await expect(preview.getByText("Responsible for managing the warehouse team")).toHaveCount(0);
  await page.getByRole("button", { name: "Undo" }).first().click();
  await expect(preview.getByText("Responsible for managing the warehouse team")).toBeVisible();
  await page.getByRole("button", { name: "Accept all remaining" }).click();
  await expect(preview.getByText("Responsible for managing the warehouse team")).toHaveCount(0);
  // Facts are untouched.
  await expect(preview.getByText("Loaded 14 trailers a shift")).toBeVisible();
  await expect(preview.getByText(/Calder Freight/)).toBeVisible();

  await page
    .getByLabel("Paste the job advert")
    .fill(
      "Warehouse Team Leader. You will lead a team of pickers, own stock control and inventory accuracy, and operate a forklift. Experience of stock control, health and safety audits and forklift operation is essential.",
    );
  await page.getByRole("button", { name: "Compare with this job" }).click();
  await expect(page.getByText(/Your CV uses \d+ of the advert's \d+ key terms/)).toBeVisible({ timeout: 60_000 });

  await page.screenshot({ path: "test-results/fix-flow.png" });

  await page.getByRole("button", { name: "Edit and download" }).click();
  await expect(page.getByRole("heading", { name: "Review and download" })).toBeVisible();
  await expect(page.getByRole("region", { name: "CV preview" }).getByRole("heading", { level: 1, name: "Jordan Blake" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Download PDF" })).toBeVisible();
});
