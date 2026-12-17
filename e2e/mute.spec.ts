import { test, expect, Page } from "@playwright/test";

import { getLoudness, listenToPage } from "./audio";

const audible = 0.01;
const silent = 0.0001;

// At 10 BPM a whole note lasts 24 seconds, so a whole test fits in one note.
const longNotes = [
  { note: "C4", duration: 96 },
  { note: "D4", duration: 96 },
];

async function playProject(page: Page, boardNames: string[]) {
  const project = {
    title: "Mute test",
    createdAt: new Date(0).toLocaleString(),
    bpm: 10,
    soundBoardsState: boardNames.map((name, index) => ({
      name,
      isActive: index === 0,
      isMuted: false,
      sounds: longNotes,
    })),
  };
  await listenToPage(page);
  await page.addInitScript((value) => {
    localStorage.setItem("project1", value);
    localStorage.setItem("showTutorialFlag", "false");
  }, JSON.stringify(project));

  await page.goto("/projects/1");
  await expect(page.getByText(boardNames[0])).toBeVisible();
  await page.getByRole("button", { name: "Play" }).click();
  await expect.poll(() => getLoudness(page)).toBeGreaterThan(audible);
}

test("mute silences a board in the middle of a note", async ({ page }) => {
  await playProject(page, ["bass"]);

  await page.getByRole("button", { name: "Mute", exact: true }).click();
  await expect.poll(() => getLoudness(page)).toBeLessThan(silent);

  await page.getByRole("button", { name: "Unmute" }).click();
  await expect.poll(() => getLoudness(page)).toBeGreaterThan(audible);
});

test("mute does not silence other boards", async ({ page }) => {
  await playProject(page, ["bass", "melody"]);

  await page.getByRole("button", { name: "Mute", exact: true }).click();
  await expect(page.getByRole("button", { name: "Unmute" })).toBeVisible();
  await page.waitForTimeout(300);

  expect(await getLoudness(page)).toBeGreaterThan(audible);
});

test("clicking a tile on a muted board still plays it", async ({ page }) => {
  await playProject(page, ["bass"]);
  await page.getByRole("button", { name: "Mute", exact: true }).click();
  await expect.poll(() => getLoudness(page)).toBeLessThan(silent);

  await page.getByText("D4", { exact: true }).click();

  await expect.poll(() => getLoudness(page)).toBeGreaterThan(audible);
});
