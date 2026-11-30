import { EndCard } from "@shared/components/EndCard";
import { mountOverlay } from "@shared/mount";

import { AutomationStep } from "./svg/AutomationDiagram";
import { IntegrationDiagram } from "./svg/IntegrationDiagram";
import { TitleCard } from "./TitleCard";

// esbuild entry: bundled in demo.walk.ts and injected into the page.
// Stores mountOverlay on window so the test can call it later with page.evaluate.
const diagrams = {
  backdrop: () => (
    <div
      style={{ width: "100%", height: "100%", background: "var(--ground)" }}
    />
  ),
  "title-card": () => <TitleCard />,
  "end-card": () => <EndCard />,
  "automation-step": () => <AutomationStep />,
  "integrations-diagram": () => (
    <IntegrationDiagram initialVisibleCount={0} hideIncrementBtn />
  ),
  // add more diagrams here: "other-diagram": () => <OtherDiagram />,
};

// tells TypeScript that window has mountOverlay, so no `as any` is needed
declare global {
  interface Window {
    mountOverlay(name: keyof typeof diagrams): void;
  }
}

window.mountOverlay = (name) => mountOverlay(name, diagrams[name]());
