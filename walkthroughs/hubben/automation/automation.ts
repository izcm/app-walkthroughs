import { Page } from "@playwright/test";

import { addClasses, DELAY, pause, showText } from "@shared/helpers";
import { workshopResults } from "./workshop-results";

export async function automation(page: Page) {
  await workshopResults(page);

  // still on the ground
  const removeAbsenceText = await showText(
    page,
    "Oppgaven vi gjorde med Erik sitt fravær kan også automatiseres 😉",
  );
  await pause(page, DELAY.extended);

  // slide it off to the right, then remove it
  await addClasses(page.locator(".walkthrough-text"), "slide-out-right");
  await pause(page, 600); // same as the animation
  await removeAbsenceText();

  await page.locator("#backdrop").evaluate((el) => el.remove());
}
