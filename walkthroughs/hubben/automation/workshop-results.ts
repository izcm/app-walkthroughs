import { Page } from "@playwright/test";

import {
  DELAY,
  flashOutline,
  highlightByOutline,
  pause,
  showText,
} from "@shared/helpers";

// starts on the dashboard (reassign ends there, filters cleared), ends with the ground still up
export async function workshopResults(page: Page) {
  // the section holding the KPI cards, named by its heading
  const overview = page.getByRole("region", { name: /EU Inspections/ });

  // flash 2s, then a steady outline; the text follows 0.5s later
  const stopFlash = await flashOutline(overview);
  await pause(page, DELAY.long);
  await stopFlash();

  const removeOutline = await highlightByOutline(overview);
  await pause(page, DELAY.short);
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
  await pause(page, 8200); // ~6.7s of animation, then 1.5s still
  await page.locator("#automation-step").evaluate((el) => el.remove());
}
