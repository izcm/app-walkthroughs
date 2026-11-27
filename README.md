# App walkthroughs

Playwright scripts that record video walkthroughs of my live web apps.

## Setup

```sh
npm install
npx playwright install chromium
```

## Recording

```sh
npm run walk -- --project=hubben                    # all clips for one app
npm run walk -- --project=hubben -g "login simple"  # a single clip
```

Videos (`.webm`) are written to `out/<app>/`.

## Playground

`npm run play` and open http://localhost:5173 to preview any app's components, with live reload. To list a new app's components, give it an `svgs/index.ts` and add it to `apps` in `playground/main.tsx`.

## Layout

```
shared/                 code that works on any site
  helpers/              pacing, highlights, captions, click helpers
  overlay.ts            injectOverlay(): bundles a React entry with esbuild and runs it in the page
  mount.tsx             mountOverlay(): renders a full-screen overlay (used by svgs/mount.tsx)
  app.ts                App type + saved-session path
walkthroughs/<app>/
  app.ts                name + baseURL
  auth.setup.ts         optional: logs in once, saves the session to playwright/.auth/<app>.json
  *.walk.ts             the recorded clips
  steps.ts, ui-parts/, use-case/, svgs/, notes/   app-specific pieces
```

For each app, `playwright.config.ts` creates a `<app>:setup` project and a `<app>` project. The setup project runs first, so the clips start logged in.

## Adding a walkthrough

1. Copy `walkthroughs/hubben` to `walkthroughs/<new>` and edit its `app.ts`.
2. Add the app to the `apps` array in `playwright.config.ts`.
3. Delete `auth.setup.ts` if the app needs no login.
