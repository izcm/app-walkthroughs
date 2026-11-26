import { Page } from "@playwright/test";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

// bundles a browser entry (e.g. an svgs/mount.tsx) and runs it in the page
export async function injectOverlay(page: Page, entry: URL) {
  const { outputFiles } = await build({
    entryPoints: [fileURLToPath(entry)],
    jsx: "automatic", // no `import React` needed in the svgs
    bundle: true, // bundle dependencies
    write: false, // write in-memory
    format: "iife", // https://adhdecode.com/articles/esbuild/esbuild-iife-wrapping/
  });

  await page.addScriptTag({ content: outputFiles[0]?.text });
}
