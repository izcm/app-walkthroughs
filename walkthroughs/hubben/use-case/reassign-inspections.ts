import { expect, Page } from "@playwright/test";

import {
  DELAY,
  flashOutline,
  highlightByOutline,
  hoverAndClick,
  pause,
  showAndClick,
  showText,
} from "@shared/helpers";
import {
  backFromListView,
  clearDashboardFilters,
  inspectFirst,
} from "../steps";
import { mark } from "@shared/helpers/mark";

export async function reassignInspections(page: Page) {
  const removeSelectText = await showText(
    page,
    "Vi velger alle, og overfører dem til Marte.",
  );
  await pause(page, DELAY.long);
  await removeSelectText();

  const selectAllCheckbox = page.getByLabel(/Select all rows/);
  const selectAllLabel = page
    .locator("label", { has: selectAllCheckbox })
    .first();

  // flash it first, then check it
  const removeSelectAllFlash = await flashOutline(selectAllLabel);
  await pause(page, DELAY.long);
  await removeSelectAllFlash();

  await selectAllCheckbox.check();
  await expect(selectAllCheckbox).toBeChecked();
  await pause(page, DELAY.medium); // let the rows get selected on screen

  // batch select menu is showing now
  const assignBtn = page.getByRole("button", { name: "Assign to" });
  await showAndClick(assignBtn);

  // get the textinput in change responsible modal
  const modal = page.getByRole("dialog", { name: "Assign responsibility" });

  await modal.getByRole("textbox").pressSequentially("Marte", { delay: 200 }); // search box

  await hoverAndClick(modal.getByRole("option", { name: /Marte/ })); // pick employee
  await showAndClick(
    modal.getByRole("button", { name: "Assign", exact: true }),
    DELAY.medium,
  );

  mark("assign-wait-start");
  const toasts = page.getByRole("region", { name: /notifications/i });
  await toasts.waitForFunction(
    (element, text) => element.textContent.includes(text),
    "Notifications sent!",
  ); // wait for notifications to be sent
  await pause(page, DELAY.long);
  mark("assign-wait-end");

  const closeButtons = toasts.getByRole("button", { name: "Close toast" });
  for (const btn of (await closeButtons.all()).reverse()) await btn.click();

  await pause(page, DELAY.medium);
  await inspectFirst(page);

  const removeMarteText = await showText(
    page,
    "Marte er nå ansvarlig for inspeksjonene …",
  );

  const responsibleCard = page
    .locator("aside")
    .locator("section")
    .filter({ hasText: "Maintenance responsible" })
    .locator(".raised-outline-panel");

  // text stays 3s, the flash starts for its last 1s and runs 2s in total
  await pause(page, DELAY.long - DELAY.medium);
  const removeCardOutline = await flashOutline(responsibleCard);
  await pause(page, DELAY.medium);
  await removeMarteText();
  await pause(page, DELAY.long - DELAY.medium);
  await removeCardOutline();

  const removeEmailText = await showText(
    page,
    "… og har blitt varslet på epost.",
  );
  await pause(page, DELAY.long);
  await removeEmailText();

  const row = page
    .getByRole("row")
    .filter({ hasText: "marte.olsen@izblocks.com" });
  await row.waitFor({ state: "visible" });

  const removeRowOutline = await flashOutline(row);
  await pause(page, DELAY.long);
  await removeRowOutline();

  const syncFiltersBtn = page.getByRole("button", {
    name: /no longer match filters/,
  });
  await hoverAndClick(syncFiltersBtn);

  await backFromListView(page);
  await clearDashboardFilters(page);
  await pause(page, DELAY.long);
}
