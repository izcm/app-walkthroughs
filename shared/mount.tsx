import { ReactNode } from "react";
import { createRoot } from "react-dom/client";

// browser-side: render a full-screen overlay; call from an esbuild entry passed to injectOverlay
export function mountOverlay(id: string, node: ReactNode) {
  const el = document.createElement("div");

  el.id = id;
  el.style.cssText =
    "position:fixed;inset:0;z-index:999999;background:var(--ground)";

  document.body.append(el);

  createRoot(el).render(node);
}
