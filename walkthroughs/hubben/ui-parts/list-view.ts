import { Page } from "@playwright/test";

import {
  DELAY,
  flashOutline,
  highlightByOutline,
  hoverAndClick,
  pause,
  showText,
} from "@shared/helpers";
import { backFromListView } from "../steps";

// list view walkthrough, runs after drilling into the workspace
export async function listViewIntro(page: Page) {
  const removeFiltersText = await showText(
    page,
    "Filtrene vi satt gjelder fortsatt.",
  );
  await pause(page, DELAY.long);
  await removeFiltersText();

  // flash the first filter
  const firstFilter = page.locator(".chip-in .chip").first();
  const removeOutline = await flashOutline(firstFilter);
  await pause(page, DELAY.medium);
  await removeOutline();

  await hoverAndClick(firstFilter);
  await pause(page, DELAY.long);

  await firstFilter.click(); // closes it
  await pause(page, DELAY.short);

  // hover + outline Inspect, and keep it there while the panel text shows
  const inspectBtn = page.getByRole("button", { name: "Inspect" }).first();
  await inspectBtn.hover();
  const removeInspectOutline = await highlightByOutline(inspectBtn);

  const removePanelText = await showText(
    page,
    "Sidepanelet viser detaljer per oppføring.",
  );
  await pause(page, DELAY.medium);

  await inspectBtn.click();
  await removeInspectOutline();
  await pause(page, DELAY.medium);

  await removePanelText();

  await pause(page, DELAY.long);

  // back to the dashboard
  await backFromListView(page);
}
