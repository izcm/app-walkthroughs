import { Locator, Page } from "@playwright/test";

import { hoverAndClick } from "../actions";
import { highlightByOutline } from "../decorate";
import { DELAY, pause } from "../pace";

// "2026-12-30" in local time, like the picker's data-day
const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// months since year 0, so two dates subtract to a month difference
const monthIndex = (d: Date) => d.getFullYear() * 12 + d.getMonth();

// goes to `date`'s month, then returns its day button
async function dayIn(calendar: Locator, date: Date) {
  // the first day of the shown month (skips grayed days from the month before)
  const firstDay = await calendar
    .locator("[data-day]:not([data-outside])")
    .first()
    .getAttribute("data-day");
  const months = monthIndex(date) - monthIndex(new Date(`${firstDay}T00:00`));

  const arrow = calendar.getByRole("button", {
    name: months > 0 ? "Go to the Next Month" : "Go to the Previous Month",
  });
  for (let i = 0; i < Math.abs(months); i++) await hoverAndClick(arrow);

  return calendar.locator(`[data-day="${iso(date)}"] button`);
}

// picks from → to in @a2zb/react's DateRangePicker
export async function pickDateRange(
  page: Page,
  { from, to }: { from: Date; to: Date },
) {
  await hoverAndClick(page.getByRole("button", { name: /^Date range:/ }));
  const calendar = page.getByRole("dialog", { name: "Choose date range" });

  // start
  await hoverAndClick(await dayIn(calendar, from));
  await pause(page, DELAY.short);

  // end: outlined while hovered; clicking it closes the calendar
  const end = await dayIn(calendar, to);
  const removeOutline = await highlightByOutline(end);
  await end.hover();
  await pause(page, DELAY.short);
  await removeOutline(); // before the click, while the day still exists
  await end.click();
}
