import { Page } from "@playwright/test";

import {
  DELAY,
  flashOutline,
  hoverAndClick,
  pause,
  scrollToTop,
  showAndClick,
  showText,
} from "@shared/helpers";
import { drillToWorkspace } from "../steps";

export async function dashboardIntro(page: Page) {
  const removeInteractiveText = await showText(
    page,
    "Dashboardet er interaktivt, man trykker rundt for å sette filtre.",
  );
  await pause(page, DELAY.extended);
  await removeInteractiveText();

  {
    const timeline = page.getByTestId("timeline-card");

    // just for show, the last click clears the status filter again
    for (const name of [
      "Approved",
      "First attempt",
      "Rejected",
      "Unresolved",
    ]) {
      await hoverAndClick(
        timeline.getByRole("button", { name, exact: true }),
        DELAY.short,
      );
    }
    await pause(page, DELAY.medium);
  }

  {
    const rejectedLegend = page
      .getByTestId("timeline-card")
      .getByRole("button", { name: "Rejected", exact: true });

    await hoverAndClick(rejectedLegend);
  }

  // {
  //   const longHaul = page
  //     .getByTestId("assignments-card")
  //     .getByRole("row", { name: "Long-haul Nordics" });

  //   await hoverAndClick(longHaul);
  // }

  await pause(page, DELAY.short);
  const removeDrillText = await showText(page, "Se samme info i listevisning.");
  await pause(page, DELAY.long);
  await removeDrillText();

  const stopFlash = await flashOutline(
    page.getByRole("button", { name: "Drill to workspace" }),
  );
  await pause(page, DELAY.long);
  await stopFlash();

  // redirect focus to drilldown button
  await drillToWorkspace(page);
}
