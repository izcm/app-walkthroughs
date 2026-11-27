import { expect, test } from "@playwright/test";

import { addWalkthroughStyles, DELAY, pause, showText } from "@shared/helpers";
import { injectOverlay } from "@shared/overlay";

import { dashboardIntro, listViewIntro } from "./ui-parts";
import { findInspections, reassignInspections } from "./use-case";

test("walkthrough", async ({ page }) => {
  await page.goto("/eu-inspections");

  await addWalkthroughStyles(page);

  await injectOverlay(page, new URL("./svgs/mount.tsx", import.meta.url));

  await expect(page.locator("#integrations-diagram svg")).toBeVisible();
  await pause(page, 20000);

  await page.locator("#integrations-diagram").evaluate((el) => el.remove());

  await showText(page, "I Hubben får man oversikt over kommende inspeksjoner.");

  await pause(page, DELAY.medium);

  // ui
  await dashboardIntro(page);
  await listViewIntro(page);

  // use case
  await findInspections(page);
  await reassignInspections(page);
});
