import { radialLayout } from "@a2zb/svg";

export function surroundLayout({
  bounds,
  itemSize,
  shape,
  radialLayout: radialOptions,
}: {
  bounds: { width: number; height: number };
  itemSize: { width: number; height: number };
  shape: "ellipse" | "box";
  radialLayout: Parameters<typeof radialLayout>[0];
}) {
  const center = {
    centerX: bounds.width / 2,
    centerY: bounds.height / 2,
  };

  const slices = radialLayout(radialOptions);

  const items = slices.map((slice) => {
    const angle = slice.midAngle;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);

    const rx = (bounds.width - itemSize.width) / 2;
    const ry = (bounds.height - itemSize.height) / 2;

    // box: push the point along its angle out to the edge of the bounds (only items at exactly 45°, 135°, … land in a corner)
    const scale =
      shape === "box" ? 1 / Math.max(Math.abs(dx), Math.abs(dy)) : 1;

    const x = center.centerX + dx * rx * scale;
    const y = center.centerY + dy * ry * scale;

    return { ...slice, x, y };
  });

  return items;
}
