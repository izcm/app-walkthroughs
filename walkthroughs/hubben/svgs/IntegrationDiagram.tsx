import { paddedBox, spaceBetween } from "@a2zb/svg";

// placeholder: a row of dots spread across the content box
export function IntegrationDiagram() {
  const viewboxWidth = 600;
  const viewboxHeight = 400;

  const { contentX, contentY, contentWidth, contentHeight, unit } = paddedBox(
    viewboxWidth,
    viewboxHeight,
    1,
  );

  // a row of dots, first and last flush with the content box's sides
  const dots = (() => {
    const count = 5; // knob
    const radius = unit * 0.6; // knob

    const cy = contentY + contentHeight / 2; // vertical middle of the content box

    const items = Array.from({ length: count }, (_, index) => ({
      cx:
        spaceBetween({
          index,
          itemCount: count,
          itemSize: radius * 2,
          start: contentX,
          end: contentX + contentWidth,
        }) + radius,
      cy,
    }));

    return { radius, items };
  })();

  return (
    <svg
      viewBox={`0 0 ${viewboxWidth} ${viewboxHeight}`}
      overflow="visible"
      style={{ display: "block", width: "100%", height: "100%" }}
    >
      {/* dots */}
      {dots.items.map(({ cx, cy }, i) => (
        <circle key={i} cx={cx} cy={cy} r={dots.radius} fill="var(--accent)" />
      ))}
    </svg>
  );
}
