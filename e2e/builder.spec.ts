import { expect, test } from "@playwright/test";

test("build a CV from scratch and download it in every format", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Build my CV" }).first().click();
  await expect(page.getByRole("heading", { name: "Choose a template" })).toBeVisible();

  await page.getByRole("radio", { name: /Banner/ }).click();
  await page.getByRole("button", { name: "Next: Details" }).click();

  await page.getByLabel("Full name").fill("Jordan Blake");
  await page.getByLabel("Job title").fill("Warehouse Supervisor");
  await page.getByLabel("Email").fill("jordan.blake@example.com");
  await page.getByLabel("Phone").fill("07700 900456");
  await page.getByLabel("Location").fill("Derby");

  const preview = page.getByRole("region", { name: "CV preview" });
  await expect(preview.getByRole("heading", { level: 1, name: "Jordan Blake" })).toBeVisible();

  await page.getByRole("button", { name: "Next: Profile" }).click();
  await page
    .getByLabel("Your profile")
    .fill(
      "Warehouse supervisor with five years running day and night shifts at a regional distribution centre. Leads a team of twelve pickers and packers, keeps dispatch accuracy above target and trains every new starter on safe handling.",
    );

  await page.getByRole("button", { name: "Next: Experience" }).click();
  await page.getByRole("button", { name: "Add a job" }).click();
  await page.getByLabel("Job title").fill("Warehouse Supervisor");
  await page.getByLabel("Employer").fill("Calder Freight");
  await page.getByLabel("Start").fill("Mar 2021");
  await page.getByLabel("I work here now").check();
  await page.getByRole("textbox", { name: "Bullet point 1" }).fill("Supervised 12 pickers and packers across two shifts.");
  await expect(preview.getByText("Supervised 12 pickers and packers across two shifts.")).toBeVisible();
  await expect(preview.getByText("Mar 2021 to Present")).toBeVisible();

  await page.getByRole("button", { name: "Next: Education and skills" }).click();
  await page.getByLabel("Add skills").fill("Forklift licence, Stock control, Rota planning, Excel, Team training");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(preview.getByText("Stock control")).toBeVisible();

  await page.getByRole("button", { name: "Next: Review" }).click();
  await expect(page.getByRole("heading", { name: "Review and download" })).toBeVisible();

  for (const [button, extension] of [
    ["Download PDF", ".pdf"],
    ["Download Word", ".docx"],
    ["Download plain text", ".txt"],
  ] as const) {
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: button }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe(`Jordan-Blake-CV${extension}`);
  }

  // The draft survives a reload.
  await page.reload();
  await expect(page.getByRole("heading", { name: "Review and download" })).toBeVisible();
  await expect(preview.getByRole("heading", { level: 1, name: "Jordan Blake" })).toBeVisible();
});
