import { expect, Page, test } from "@playwright/test";

import {
  addClasses,
  addWalkthroughStyles,
  DELAY,
  pause,
  scrollToTop,
  showText,
} from "@shared/helpers";
import { injectOverlay } from "@shared/overlay";

import { automation } from "./automation";
import { logIn } from "./steps";
import { dashboardIntro, listViewIntro } from "./ui-parts";
import { findInspections, reassignInspections } from "./use-case";
import { mark, saveMarkers, startMarkers } from "@shared/helpers/mark";

// start logged out: the login happens on camera
test.use({ storageState: { cookies: [], origins: [] } });

// open the app (logged out, so the login page), add demo styles, hide the nav
async function setup(page: Page) {
  await page.goto("/");

  await addWalkthroughStyles(page);

  // css, so the nav is already hidden when we land after logging in
  await page.addStyleTag({ content: "nav { display: none !important; }" });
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

  // reveal the systems one by one: the first after a beat, then 2.5s apart (each takes ~2s to settle, plus a short rest)
  const nextSystem = page.getByTestId("next-system");
  for (let i = 0; i < 4; i++) {
    await pause(page, i === 0 ? DELAY.medium : DELAY.medium + DELAY.short);
    await nextSystem.click();
  }

  // hold until the packets reach the hub (1.5s for the last line + 3s trip), then 1.5s still to breathe
  await pause(page, 6000);

  await addClasses(page.locator("#integrations-diagram"), "fade-out");
  await pause(page, 500); // same as the animation
  await page.locator("#integrations-diagram").evaluate((el) => el.remove());
}

const section = { className: "walkthrough-section" };

test("walkthrough", async ({ page }) => {
  startMarkers();
  await setup(page);

  // intro, on the backdrop
  mark("start");
  await page.evaluate(() => window.mountOverlay("backdrop"));
  await titleCard(page);

  const removeIntegrations = await showText(page, "1. Integrasjoner", section);
  await pause(page, DELAY.long);
  await removeIntegrations();

  const removeSourcesText = await showText(
    page,
    "Hubben samler informasjon fra fire ulike datakilder til en felles database.",
  );
  await pause(page, DELAY.extended + DELAY.short); // long sentence: 4s
  await removeSourcesText();

  await integrationDiagram(page);

  await pause(page, DELAY.short);

  const removeBrowserIntro = await showText(
    page,
    "Hubben har også en browser applikasjon.",
  );
  await pause(page, DELAY.long + DELAY.short);
  await removeBrowserIntro();

  // fade the backdrop out, so the login page fades in
  await addClasses(page.locator("#backdrop"), "fade-out");
  await pause(page, 500); // same as the animation
  await page.locator("#backdrop").evaluate((el) => el.remove());
  await pause(page, DELAY.short);

  mark("login-start");
  await logIn(page);
  mark("login-end");

  await pause(page, DELAY.long);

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

  await automation(page);

  // the end: everything is in after ~2.6s, then hold
  await page.evaluate(() => window.mountOverlay("end-card"));
  await pause(page, DELAY.long + DELAY.extended);

  await saveMarkers();
});
