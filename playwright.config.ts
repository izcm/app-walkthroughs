import { defineConfig, devices, Project } from "@playwright/test";

import { App, authFile } from "./shared/app";
import { hubben } from "./walkthroughs/hubben/app";

/* one entry per walkthroughs/<name>/; run one with --project=<name> */
const apps: App[] = [hubben];

function projectsFor(app: App): Project[] {
  const testDir = `walkthroughs/${app.name}`;
  const outputDir = `out/${app.name}`;

  return [
    /* logs in once and saves the session, not recorded; no *.setup.ts = no-op */
    {
      name: `${app.name}:setup`,
      testDir,
      testMatch: "*.setup.ts",
      outputDir,
      use: { baseURL: app.baseURL },
    },

    /* video clips for the walkthrough */
    {
      name: app.name,
      timeout: 3 * 60_000, // clips are long by design
      testDir,
      testMatch: "*.walk.ts",
      dependencies: [`${app.name}:setup`],
      outputDir,
      use: {
        ...devices["Desktop Chrome"],
        baseURL: app.baseURL,
        storageState: authFile(app),
        viewport: { width: 1920, height: 1080 },
        video: { mode: "on", size: { width: 1920, height: 1080 } },
      },
    },
  ];
}

export default defineConfig({
  reporter: "html",
  projects: apps.flatMap(projectsFor),
});
