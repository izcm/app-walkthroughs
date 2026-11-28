import { ComponentType } from "react";
import { createRoot } from "react-dom/client";

import { WALKTHROUGH_CSS } from "../shared/helpers/styles";
import { components as hubben } from "../walkthroughs/hubben/components";

/* one entry per walkthroughs/<name>/svgs/index.ts */
const apps: Record<string, Record<string, ComponentType>> = { hubben };

// "hubben/IntegrationDiagram" → component
const entries = Object.entries(apps).flatMap(([app, components]) =>
  Object.entries(components).map(([name, Component]) => ({
    key: `${app}/${name}`,
    Component,
  })),
);

const params = new URLSearchParams(location.search);
const current = entries.find((e) => e.key === params.get("c")) ?? entries[0];

// picker: switching rewrites ?c= so a reload keeps the component
const select = document.getElementById("picker") as HTMLSelectElement;
for (const { key } of entries) select.add(new Option(key, key));
if (current) select.value = current.key;
select.addEventListener("change", () => {
  params.set("c", select.value);
  location.search = params.toString();
});

// debug toggle: shows/hides .svg-debug marks
const debug = document.getElementById("debug") as HTMLInputElement;
const stage = document.getElementById("stage")!;
const syncDebug = () => stage.classList.toggle("hide-debug", !debug.checked);
debug.addEventListener("change", syncDebug);
syncDebug();

// same demo CSS the walkthrough adds (fade-in etc.)
const style = document.createElement("style");
style.textContent = WALKTHROUGH_CSS;
document.head.append(style);

if (current) createRoot(stage).render(<current.Component />);
