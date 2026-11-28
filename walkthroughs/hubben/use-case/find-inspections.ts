import { Page } from "@playwright/test";

import {
  DELAY,
  highlightByOutline,
  hoverAndClick,
  pause,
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

  // start the example from a clean dashboard
  await clearDashboardFilters(page);
  await pause(page, DELAY.long);

  await removeExampleText();

  const removeErikText = await showText(
    page,
    "Erik er ikke tilgjengelig de fire neste ukene.",
  );
  await pause(page, DELAY.long);
  await removeErikText();

  const removeFindText = await showText(
    page,
    "Vi finner inspeksjonene han har ansvar for med frist i denne perioden.",
  );
  await pause(page, DELAY.long * 2);
  await removeFindText();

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
    const { row } = tableCard(page, "assignments-card", "Long-haul Nordics");

    await showAndClick(row);
  }

  {
    const { row } = tableCard(
      page,
      "responsible-employees-card",
      "Erik Nilsen",
    );

    await showAndClick(row);
  }

  await drillToWorkspace(page);

  await pause(page, DELAY.medium);
}
