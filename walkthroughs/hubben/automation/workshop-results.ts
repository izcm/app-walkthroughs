import { Page } from "@playwright/test";

import { DELAY, highlightByOutline, pause, showText } from "@shared/helpers";

// starts on the dashboard (reassign ends there, filters cleared), ends with the ground still up
export async function workshopResults(page: Page) {
  // the section holding the KPI cards, named by its heading
  const overview = page.getByRole("region", { name: /EU Inspections dues/ });

  // outline stays on for 2s (medium + medium)
  const removeOutline = await highlightByOutline(overview);
  await pause(page, DELAY.medium);
  const removeJobText = await showText(
    page,
    "Resultatene vi ser her hentes ut via en bakgrunnsjobb.",
  );
  await pause(page, DELAY.extended);
  await removeOutline();

  await removeJobText();

  // just the ground, with text
  await page.evaluate(() => window.mountOverlay("backdrop"));

  const removeEmailText = await showText(
    page,
    "Verkstedet som utfører EU-kontrollene, sender oppdateringer på e-post.",
  );
  await pause(page, DELAY.extended + DELAY.short); // long sentence, sets up the diagram
  await removeEmailText();

  // the diagram, on top of the ground
  await page.evaluate(() => window.mountOverlay("automation-step"));
  await pause(page, 6000);
  await page.locator("#automation-step").evaluate((el) => el.remove());
}
