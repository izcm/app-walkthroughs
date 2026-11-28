import { expect, Page, test } from "@playwright/test";

import {
  addWalkthroughStyles,
  DELAY,
  pause,
  scrollToTop,
  showText,
} from "@shared/helpers";
import { injectOverlay } from "@shared/overlay";

import { dashboardIntro, listViewIntro } from "./ui-parts";
import { findInspections, reassignInspections } from "./use-case";

// open the app, add demo styles, hide the nav
async function setup(page: Page) {
  await page.goto("/eu-inspections");

  await addWalkthroughStyles(page);

  await page
    .getByRole("navigation")
    .first()
    .evaluate((element) => (element.style.display = "none"));
  await pause(page, DELAY.short);

  await injectOverlay(page, new URL("./components/mount.tsx", import.meta.url));
}

async function titleCard(page: Page) {
  await page.evaluate(() => window.mountOverlay("title-card"));
  await pause(page, DELAY.long);
  await page.locator("#title-card").evaluate((el) => el.remove());
}

async function integrationDiagram(page: Page) {
  await page.evaluate(() => window.mountOverlay("integrations-diagram"));

  await expect(page.locator("#integrations-diagram svg").first()).toBeVisible();

  // reveal the systems one by one
  const nextSystem = page.getByTestId("next-system");
  for (let i = 0; i < 4; i++) {
    await pause(page, 3000);
    await nextSystem.click();
  }

  await pause(page, 20000);

  await page.locator("#integrations-diagram").evaluate((el) => el.remove());
}

const section = { className: "walkthrough-section" };

async function automationStep(page: Page) {
  await page.evaluate(() => window.mountOverlay("automation-step"));
  await pause(page, DELAY.long);
  await page.locator("#automation-step").evaluate((el) => el.remove());
}

test("walkthrough", async ({ page }) => {
  await setup(page);

  // intro, on the backdrop
  await page.evaluate(() => window.mountOverlay("backdrop"));
  await titleCard(page);
  const removeIntegrations = await showText(page, "1. Integrasjoner", section);
  await pause(page, DELAY.long);
  await removeIntegrations();

  await integrationDiagram(page);

  const removeBrowserIntro = await showText(
    page,
    "Hubben har også en browser applikasjon, la oss sjekke den ut.",
  );
  await pause(page, DELAY.long);
  await removeBrowserIntro();
  await pause(page, DELAY.long);

  await page.locator("#backdrop").evaluate((el) => el.remove());
  await pause(page, DELAY.medium);

  // title and scroll
  const removeVisualization = await showText(page, "2. Visualisering", section);
  await scrollToTop(page.getByRole("tab", { name: "Overview" }));

  await pause(page, DELAY.long);
  await removeVisualization();
  await pause(page, DELAY.medium);

  // introductionary parts
  await dashboardIntro(page);
  await listViewIntro(page);

  // use case
  await findInspections(page);
  const removeTools = await showText(page, "3. Interaktive verktøy", section);
  await pause(page, DELAY.long);
  await removeTools();

  await reassignInspections(page);

  // automation
  const removeAutomation = await showText(page, "4. Automatisering", section);
  await pause(page, DELAY.long);
  await removeAutomation();

  await automationStep(page);
});
