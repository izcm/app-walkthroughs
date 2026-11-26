# Walkthrough SVGs

Diagrams shown full-screen during the Playwright walkthrough (`../demo.walk.ts`).

## How they get on screen

- `demo.walk.ts` calls `injectOverlay` (`shared/overlay.ts`), which bundles `mount.tsx` with esbuild (IIFE, in memory) and injects it with `page.addScriptTag`.
- `mount.tsx` calls `mountOverlay` (`shared/mount.tsx`), which appends a fixed, full-screen overlay div (e.g. `#integrations-diagram`) to the app page and renders the diagram into it.
- The test waits for the `svg` inside the overlay, then removes the overlay with `locator.evaluate((el) => el.remove())`.

## Files

- One diagram per file in `svgs/`, a named export (`IntegrationDiagram`), no props unless needed.
- The bundle runs on its own inside the app page: don't import from the app (`@/…`), only from packages, `@shared/*`, and files in this folder.
- Layout math comes from `@a2zb/svg` (`paddedBox`, `spaceBetween`, `spaceEvenly`, `alignCenter`, `alignEnd`, `stackWithGaps`, `splitWithGaps`, `cascadeLayout`, …). If a helper is missing, suggest adding it to `@a2zb/svg` instead of writing it here.

## Rules

Follow the `svg-components` skill (sections as IIFEs, `unit`-based sizes, share the layout not the drawing, no hardcoded knobs in reusable parts, inline destructuring in the JSX).

## Patterns (from swh-landing's diagrams)

- **Root setup:** `viewboxWidth` / `viewboxHeight` constants at the top, then `paddedBox(viewboxWidth, viewboxHeight, paddingUnits)` for `unit` (1/12 of the height) and the content box, then `<svg viewBox=… overflow="visible">`.
- **Section shape:** each section IIFE returns `{ groupWidth, groupHeight, translateX, translateY, … }`. Position it with `alignCenter` / `alignEnd`, with a short comment saying why (`// flush with the right edge`). The JSX places it with `<g transform={`translate(${x}, ${y})`}>`.
- **Big diagrams:** once there are several sections, move the geometry into a `layout.ts` (`fooLayout({ viewboxWidth, viewboxHeight, … })`) and export `type FooLayout = ReturnType<typeof fooLayout>`. Child components take their slice (`layout: FooLayout["dataGrid"]`).
- **Components** draw from (0, 0). Put a comment above the function saying what it shows and that it's drawn from (0, 0).
- **Data vs. geometry:** content (labels, rows, icons, values) goes in typed arrays at module top or in a `data.ts`, not mixed into the layout math.
- **Repeated items:** use `stackWithGaps` / `splitWithGaps` for rows and columns, and their `dividers` for separator lines. Use `spaceBetween` / `spaceEvenly` to spread items. Don't hand-roll `i * (size + gap)`.
- **Knobs:** in one-off diagrams, mark hand-tuned values with `// knob` (plus a short reason when it isn't obvious).
- **Colors:** use the app's CSS variables (`var(--accent)`, `var(--fg)`, `var(--muted)`, …), never hex. Debug marks are the only exception.
- **Debug marks:** give them `className="svg-debug"`, drawn as lavender `#aab4e6` dashed boxes and lines (`strokeWidth={0.75}`, `strokeDasharray="6 4"`) and pink `#ff4fa3` dots. Nothing hides `.svg-debug` in this repo yet, so remove the marks before recording.
- **Icons:** draw `lucide-react` icons straight into the SVG (`<Icon x={…} y={…} size={…} />`), with the stroke width from `glyphStrokeLucide(size, …)`.
- **Comments:** one short comment above each visible part in the JSX (`{/* label */}`).
