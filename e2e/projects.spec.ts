import { test, expect } from "@playwright/test";

test("opens the example project from the project list", async ({ page }) => {
  // The project list creates the example project on the first visit.
  await page.goto("/projects");

  await page.getByRole("link", { name: "Example project" }).click();

  await expect(page).toHaveURL("/projects/0");
  await expect(page.getByText("melody")).toBeVisible();
});

test("opens a project whose number has two digits", async ({ page }) => {
  const project = {
    title: "Tenth project",
    createdAt: new Date(0).toLocaleString(),
    bpm: 120,
    soundBoardsState: [
      {
        name: "tenth board",
        isActive: true,
        isMuted: false,
        sounds: [{ note: "C3", duration: 24 }],
      },
    ],
  };
  // Runs in the browser before the page's own code.
  await page.addInitScript((value) => {
    localStorage.setItem("project10", value);
  }, JSON.stringify(project));

  await page.goto("/projects");
  await page.getByRole("link", { name: "Tenth project" }).click();

  await expect(page).toHaveURL("/projects/10");
  await expect(page.getByText("tenth board")).toBeVisible();
});
