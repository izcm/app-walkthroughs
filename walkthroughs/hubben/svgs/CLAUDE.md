# Walkthrough SVGs

Diagrams shown full-screen during the Playwright walkthrough (`../demo.walk.ts`). Follow the `svg-components` skill.

## How they get on screen

- `demo.walk.ts` calls `injectOverlay` (`shared/overlay.ts`), which bundles `mount.tsx` with esbuild (IIFE, in memory) and injects it with `page.addScriptTag`.
- `mount.tsx` calls `mountOverlay` (`shared/mount.tsx`), which appends a fixed, full-screen overlay div (e.g. `#integrations-diagram`) to the app page and renders the diagram into it.
- The test waits for the `svg` inside the overlay, then removes the overlay with `locator.evaluate((el) => el.remove())`.

## Files

- One diagram per file, with a named export (`IntegrationDiagram`). List it in `svgs/index.ts` so the playground (`npm run play`) can show it.
- The bundle runs on its own inside the app page: don't import from the app (`@/…`), only from packages, `@shared/*`, and files in this folder.
