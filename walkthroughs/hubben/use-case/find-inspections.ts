import { Page } from "@playwright/test";

import {
  DELAY,
  highlightByOutline,
  hoverAndClick,
  pause,
  pickDateRange,
  scrollToTop,
  showAndClick,
  showText,
} from "@shared/helpers";
import { clearDashboardFilters, drillToWorkspace } from "../steps";

function tableCard(page: Page, testId: string, rowName: string) {
  const section = page.getByTestId(testId);
  const table = section.getByRole("table");
  const row = table.getByRole("row", { name: rowName });

  return { section, table, row };
}

export async function findInspections(page: Page) {
  const removeExampleText = await showText(page, "Vi tar et konkret eksempel");

  await pause(page, DELAY.short);
  await scrollToTop(page.getByRole("tab", { name: "Overview" }));

  // start the example from a clean dashboard
  await clearDashboardFilters(page);
  await pause(page, DELAY.medium);

  await removeExampleText();

  const removeErikText = await showText(
    page,
    "Erik er ikke tilgjengelig de fire neste ukene.",
  );
  await pause(page, DELAY.extended);
  await removeErikText();

  const removeFindText = await showText(
    page,
    "Vi finner inspeksjonene han har ansvar for med frist i denne perioden.",
  );
  await pause(page, DELAY.extended);
  await removeFindText();

  // the next 4 weeks, while Erik is away
  const today = new Date();
  const inFourWeeks = new Date(today);
  inFourWeeks.setDate(today.getDate() + 28);
  // no chart tooltip under the calendar while picking
  const chart = page.getByTestId("timeline-card");
  await chart.evaluate((el) => (el.style.pointerEvents = "none"));
  await pickDateRange(page, { from: today, to: inFourWeeks });
  await page.mouse.move(0, 0); // off the chart before it takes hover again
  await chart.evaluate((el) => (el.style.pointerEvents = ""));
  await pause(page, DELAY.short);

  {
    const timeline = page.getByTestId("timeline-card");
    const statuses = ["First attempt", "Rejected", "Unresolved"].map((name) =>
      timeline.getByRole("button", { name, exact: true }),
    );

    // outline all of them at once, then click them one by one
    // const removeOutlines = await Promise.all(statuses.map(highlightByOutline));
    await pause(page, DELAY.short);

    for (const status of statuses) {
      await hoverAndClick(status);
    }

    await pause(page, DELAY.short);
    // await Promise.all(removeOutlines.map((remove) => remove()));
  }

  {
    const { row } = tableCard(
      page,
      "responsible-employees-card",
      "Erik Nilsen",
    );

    await hoverAndClick(row);
  }

  await pause(page, DELAY.medium); // 1s
  await drillToWorkspace(page);

  await pause(page, DELAY.medium);
}
