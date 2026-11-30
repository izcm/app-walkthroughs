import { RefObject, useLayoutEffect, useState } from "react";

// screen px per viewBox unit, for an svg with the default preserveAspectRatio ("meet")
export function useViewBoxScale(
  ref: RefObject<SVGSVGElement | null>,
  viewboxWidth: number,
  viewboxHeight: number,
) {
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new ResizeObserver(() => {
      const { width, height } = el.getBoundingClientRect();
      setScale(Math.min(width / viewboxWidth, height / viewboxHeight));
    });
    observer.observe(el);

    return () => observer.disconnect();
  }, [ref, viewboxWidth, viewboxHeight]);

  return scale;
}
