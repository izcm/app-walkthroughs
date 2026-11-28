import { Page } from "@playwright/test";

import {
  DELAY,
  flashOutline,
  highlightByOutline,
  hoverAndClick,
  pause,
  showText,
} from "@shared/helpers";
import { backFromListView, inspectFirst } from "../steps";

// list view walkthrough, runs after drilling into the workspace
export async function listViewIntro(page: Page) {
  const removeFiltersText = await showText(
    page,
    "Filtrene vi satt gjelder fortsatt.",
  );
  await pause(page, DELAY.long);
  await removeFiltersText();

  // first filter pill
  const firstFilter = page.locator(".chip-in .chip").first();

  // flash the first filter
  const removeOutline = await flashOutline(firstFilter);
  await pause(page, DELAY.medium);
  await removeOutline();

  await hoverAndClick(firstFilter);
  await pause(page, DELAY.long);

  await firstFilter.click();
  await pause(page, DELAY.long);

  const removePanelText = await showText(
    page,
    "Sidepanelet viser detaljer per oppføring.",
  );
  await pause(page, DELAY.medium);

  await inspectFirst(page);
  await pause(page, DELAY.short);

  await removePanelText();

  await pause(page, DELAY.long);

  // back to the dashboard
  await backFromListView(page);
}
