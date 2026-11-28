import { Locator, Page } from "@playwright/test";

import { highlightByOutline } from "./decorate";
import { DELAY, pause } from "./pace";

// smooth-scrolls so the element's top touches the top of the viewport
export async function scrollToTop(locator: Locator) {
  await locator.evaluate((element) =>
    element.scrollIntoView({ block: "start", behavior: "smooth" }),
  );
}

// parent for one element: outline + hover, wait, click, wait, remove outline
export async function showAndClick(
  locator: Locator,
  timeout: number = DELAY.short,
) {
  const page = locator.page();
  const removeOutline = await highlightByOutline(locator);

  await locator.hover();
  await pause(page, timeout);

  await removeOutline();
  await locator.click();
  await pause(page, timeout);
}

// hover, wait, then click
export async function hoverAndClick(
  locator: Locator,
  timeout: number = DELAY.short,
) {
  await locator.hover();
  await pause(locator.page(), timeout);
  await locator.click();
}

type TextOptions = {
  x?: string; // box center, any CSS length, default "50%"
  y?: string; // default "50%"
  timeout?: number;
  className?: string; // added next to "walkthrough-text"
};

// shows text in a box centered on (x, y) for `timeout` ms, then removes it
export async function showText(
  page: Page,
  text: string,
  {
    x = "50%",
    y = "50%",
    timeout = DELAY.long,
    className = "",
  }: TextOptions = {},
) {
  await page.evaluate(
    ({ text, x, y, className }) => {
      const overlay = document.createElement("div");

      overlay.id = "walkthrough-text";
      overlay.className = `walkthrough-text ${className}`;
      overlay.textContent = text;
      overlay.style.left = x;
      overlay.style.top = y;

      document.body.appendChild(overlay);
    },
    { text, x, y, className },
  );

  await pause(page, timeout);

  await page.evaluate(() =>
    document.getElementById("walkthrough-text")?.remove(),
  );
}
