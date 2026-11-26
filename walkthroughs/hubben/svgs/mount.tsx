import { mountOverlay } from "@shared/mount";

import { IntegrationDiagram } from "./IntegrationDiagram";

// esbuild entry: bundled in demo.walk.ts and injected into the page as a full-screen overlay
mountOverlay("integrations-diagram", <IntegrationDiagram />);
