import { expect, test } from "@playwright/test";

test("opens the workspace shell with API-backed dashboard data", async ({ page }) => {
  await page.goto("http://localhost:5173");
  await expect(page.getByText("Bug Bounty Workspace")).toBeVisible();
  await expect(page.getByText("No overdue follow-ups right now.")).toBeVisible();

  await page.goto("http://localhost:5173/programs");
  await page.getByLabel("Program name").fill("Acme Bounty");
  await page.getByLabel("Platform").fill("HackerOne");
  await expect(page.getByText("Scope Safety")).toBeVisible();

  await page.goto("http://localhost:5173/findings");
  await expect(page.getByText("Finding Details")).toBeVisible();
  await expect(page.getByText("Submission Readiness")).toBeVisible();
});
