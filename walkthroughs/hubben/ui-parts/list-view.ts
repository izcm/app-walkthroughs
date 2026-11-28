import { Page } from "@playwright/test";

import {
  DELAY,
  flashOutline,
  hoverAndClick,
  pause,
  showText,
} from "@shared/helpers";
import { backFromListView, inspectFirst } from "../steps";

// list view walkthrough, runs after drilling into the workspace
export async function listViewIntro(page: Page) {
  // first filter pill
  const firstFilter = page.locator(".chip-in .chip").first();
  // const addFilterBtn = page.getByRole("button", { name: "+ Add filter" });

  // flash the first filter
  const removeOutline = await flashOutline(firstFilter);

  await showText(page, "Filtrene vi satt gjelder fortsatt.");
  await pause(page, DELAY.medium);

  await removeOutline();
  await hoverAndClick(firstFilter);
  await pause(page, DELAY.medium);

  await showText(page, "Sidepanelet viser detaljer per oppføring.");

  await inspectFirst(page);
  await pause(page, DELAY.long);

  // back to the dashboard
  await backFromListView(page);
}
