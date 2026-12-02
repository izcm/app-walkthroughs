import { Locator, Page } from "@playwright/test";

import { DELAY, pause } from "./pace";
import { WALKTHROUGH_CSS } from "./styles";

// call after every page.goto — a full page load drops injected styles
export async function addWalkthroughStyles(page: Page) {
  await page.addStyleTag({ content: WALKTHROUGH_CSS });
}

// adds classes and returns a function that removes them again
export async function addClasses(locator: Locator, classList: string) {
  const classes = classList.split(" ").filter(Boolean);

  await locator.evaluate(
    (element, classes) => element.classList.add(...classes),
    classes,
  );

  return () =>
    locator.evaluate(
      (element, classes) => element.classList.remove(...classes),
      classes,
    );
}

// adds an outline and returns a function that removes it again
export async function highlightByOutline(locator: Locator) {
  return addClasses(locator, "walkthrough-outline");
}

export async function flashOutline(locator: Locator) {
  return addClasses(locator, "walkthrough-outline walkthrough-flash");
}

export async function highlightByOverlay(
  locator: Locator,
  timeout: number = DELAY.long,
) {
  await locator.evaluate((element) => {
    const el = element as HTMLElement;

    el.style.position = "relative";
    el.style.zIndex = "9999";
    el.style.boxShadow = "0 0 0 9999px rgba(0, 0, 0, 0.65)";
  });

  await pause(locator.page(), timeout);

  await locator.evaluate((element) => {
    const el = element as HTMLElement;

    el.style.removeProperty("z-index");
    el.style.removeProperty("position");
    el.style.removeProperty("box-shadow");
  });
}

type TextOptions = {
  x?: string; // box center, any CSS length, default "50%"
  y?: string; // default "50%"
  className?: string; // added next to "walkthrough-text"
};

// shows text in a box centered on (x, y); returns a function that removes it
export async function showText(
  page: Page,
  text: string,
  { x = "50%", y = "50%", className = "" }: TextOptions = {},
) {
  const overlay = await page.evaluateHandle(
    ({ text, x, y, className }) => {
      const overlay = document.createElement("div");

      overlay.className = `walkthrough-text ${className}`;
      overlay.textContent = text;
      overlay.style.left = x;
      overlay.style.top = y;

      return document.body.appendChild(overlay);
    },
    { text, x, y, className },
  );

  return () => overlay.evaluate((el) => el.remove());
}
