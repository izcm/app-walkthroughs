import { alignCenter, glyphStrokeLucide, stackWithGaps } from "@a2zb/svg";
import { LucideIcon } from "lucide-react";

// a card with an icon and a text, drawn from (0, 0)
// row: icon left of the text; stacked: icon over the text
export function Card({
  width,
  height,
  icon: Icon,
  text,
  variant = "row",
  textScale = 1,
}: {
  width: number;
  height: number;
  icon: LucideIcon;
  text: string;
  variant?: "row" | "stacked";
  textScale?: number; // scales icon and text together
}) {
  const iconSize = height * 0.5 * textScale;

  return (
    <>
      {/* card */}
      <rect
        width={width}
        height={height}
        stroke="var(--accent)"
        fill="var(--raised)"
        rx={height / 8}
      />

      {variant === "row"
        ? (() => {
            const pad = (height - iconSize) / 2; // same space above, below and left of the icon
            const fontSize = height * 0.3 * textScale;

            return (
              <>
                {/* icon */}
                <Icon
                  x={pad}
                  y={pad}
                  size={iconSize}
                  color="var(--accent)"
                  strokeWidth={glyphStrokeLucide(iconSize)}
                />

                {/* text */}
                <text
                  x={pad * 2 + iconSize}
                  y={height / 2}
                  fontSize={fontSize}
                  fill="var(--fg)"
                  dominantBaseline="central"
                >
                  {text}
                </text>
              </>
            );
          })()
        : (() => {
            const labelSize = height * 0.14 * textScale;

            // icon with the label right under it, the pair centered in the card
            const { starts } = stackWithGaps([iconSize, labelSize], labelSize * 0.5);
            const { offset: top } = alignCenter(height, starts[1] + labelSize);

            return (
              <>
                {/* icon */}
                <Icon
                  x={width / 2 - iconSize / 2}
                  y={top + starts[0]}
                  size={iconSize}
                  color="var(--accent)"
                  strokeWidth={glyphStrokeLucide(iconSize, 1)}
                />

                {/* label */}
                <text
                  x={width / 2}
                  y={top + starts[1] + labelSize / 2}
                  fontSize={labelSize}
                  fill="var(--fg)"
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {text}
                </text>
              </>
            );
          })()}
    </>
  );
}
