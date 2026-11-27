import {
  alignCenter,
  deg,
  glyphStrokeLucide,
  paddedBox,
  roundedCornerPath,
  stackWithGaps,
} from "@a2zb/svg";
import {
  Briefcase,
  Car,
  Database,
  FileSpreadsheet,
  LucideIcon,
  Mail,
} from "lucide-react";
import { mirrorAngles, pointOnRectangle } from "./geometry";
import { surroundLayout } from "./layouts/surroundLayout";

export type System = {
  title: string;
  icon: LucideIcon;
  provides: string[]; // what the hub gets from this system
};

export type Hub = {
  label: string;
  icon: LucideIcon;
};

const defaultHub: Hub = { label: "Database", icon: Database };

// placeholder data, fill in the real values
const defaultSystems: System[] = [
  { title: "Innboks", icon: Mail, provides: ["Verksted resultater"] },
  { title: "Excel-ark", icon: FileSpreadsheet, provides: ["Leieavtaler"] },
  { title: "Vegvesen", icon: Car, provides: ["Kjøretøy", "EU-kontroller"] },
  { title: "PowerOffice", icon: Briefcase, provides: ["Ansatte"] },
];

// a hub in the middle, the systems evenly around it
export function IntegrationDiagram({
  hub = defaultHub,
  systems = defaultSystems,
}: {
  hub?: Hub;
  systems?: System[];
}) {
  const viewboxWidth = 800;
  const viewboxHeight = 450;

  const boxWidth = viewboxWidth * 0.8;

  const {
    contentX: boxX,
    contentY,
    contentWidth,
    contentHeight,
    unit,
  } = paddedBox(boxWidth, viewboxHeight, 1);

  // the narrower box, centered across the full width
  const contentX = boxX + alignCenter(viewboxWidth, boxWidth).offset;

  const center = {
    centerX: contentX + contentWidth / 2,
    centerY: contentY + contentHeight / 2,
  };

  const circle = {
    ...center,
    radius: 1,
  };

  const nodes = (() => {
    const bounds = {
      width: contentWidth,
      height: contentHeight,
    };

    const itemSize = { width: unit * 5, height: unit * 1.5 };
    const iconSize = itemSize.height * 0.5;
    const pad = (itemSize.height - iconSize) / 2; // same space above, below and left of the icon
    const fontSize = itemSize.height * 0.3;

    const items = surroundLayout({
      bounds,
      itemSize,
      shape: "box",
      radialLayout: { values: systems.map(() => 1) },
    });

    const drawing = () =>
      items.map((pos, i) => {
        const { title, icon: Icon } = systems[i];
        const x = contentX + pos.x - itemSize.width / 2;
        const y = contentY + pos.y - itemSize.height / 2;

        return (
          <g key={i} transform={`translate(${x}, ${y})`}>
            {/* card */}
            <rect
              width={itemSize.width}
              height={itemSize.height}
              stroke="var(--accent)"
              fill="var(--raised)"
              rx={itemSize.height / 8}
            />

            {/* icon */}
            <Icon
              x={pad}
              y={pad}
              size={iconSize}
              color="var(--accent)"
              strokeWidth={glyphStrokeLucide(iconSize)}
            />

            {/* title */}
            <text
              x={pad * 2 + iconSize}
              y={itemSize.height / 2}
              fontSize={fontSize}
              fill="var(--fg)"
              dominantBaseline="central"
            >
              {title}
            </text>
          </g>
        );
      });
    return { drawing, items, itemSize };
  })();

  const hubBox = (() => {
    const size = {
      width: unit * 3,
      height: unit * 3,
    };

    const { centerX, centerY } = circle;

    const angles = mirrorAngles([30, 150]).map(deg);

    const { width, height } = size;
    const { label, icon: Icon } = hub;
    const iconSize = height * 0.5;
    const labelSize = height * 0.14;

    // icon with the label right under it, the pair centered in the hub
    const { starts } = stackWithGaps([iconSize, labelSize], labelSize * 0.5);
    const { offset } = alignCenter(height, starts[1] + labelSize);
    const top = centerY - height / 2 + offset;
    // const scale =
    const hubOuts = nodes.items.map((item, i) =>
      pointOnRectangle({
        angle: angles[i],
        rectangle: { centerX, centerY, width, height },
      }),
    );

    const drawing = () => (
      <>
        {/* glow */}
        <defs>
          <filter id="hub-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow
              dx={0}
              dy={0}
              stdDeviation={unit * 0.2}
              floodColor="var(--accent)"
              floodOpacity={0.1}
            />
          </filter>
        </defs>

        {/* hub */}
        <rect
          x={centerX - width / 2}
          y={centerY - height / 2}
          width={width}
          height={height}
          stroke="var(--accent)"
          fill="var(--raised)"
          rx={height / 8}
          filter="url(#hub-glow)"
        />

        {/* icon */}
        <Icon
          x={centerX - iconSize / 2}
          y={top + starts[0]}
          size={iconSize}
          color="var(--accent)"
          strokeWidth={glyphStrokeLucide(iconSize, 1)}
        />

        {/* label */}
        <text
          x={centerX}
          y={top + starts[1] + labelSize / 2}
          fontSize={labelSize}
          fill="var(--fg)"
          textAnchor="middle"
          dominantBaseline="central"
        >
          {label}
        </text>
      </>
    );

    return { drawing, hubOuts };
  })();

  const connectors = (() => {
    // same order: hubOuts[i] belongs to nodes.items[i]
    const lines = nodes.items.map((item, i) => ({
      from: hubBox.hubOuts[i],
      to: { x: contentX + item.x, y: contentY + item.y }, // node center, hidden under the card
      provides: systems[i].provides,
    }));

    // straight lines with only the corner rounded: 0 = sharp L
    const cornerRadius = unit * 0.5;

    const dash = unit * 0.2;
    const dashGap = unit * 0.15;
    const packet = { length: unit * 0.3, thickness: unit * 0.08 }; // the moving rounded pill
    const flowSeconds = 5; // how long one packet takes from card to hub

    const pillHeight = unit * 0.6;
    const pillFont = pillHeight * 0.55;
    const pillPad = pillHeight * 0.5;
    const pillGap = pillHeight * 0.5;
    // rough width: SVG can't measure text before it's drawn
    const pillWidth = (text: string) =>
      text.length * pillFont * 0.55 + pillPad * 2;

    const drawing = () =>
      lines.map(({ from, to, provides }, i) => {
        const corner = { x: to.x, y: from.y }; // hub out's y, node's x
        const d = roundedCornerPath(from, corner, to, cornerRadius);

        // pills stacked top to bottom, centered on the vertical part between the corner and the card's edge
        const widths = provides.map(pillWidth);
        const cardEdgeY =
          to.y - Math.sign(to.y - from.y) * (nodes.itemSize.height / 2);
        const { starts } = stackWithGaps(
          provides.map(() => pillHeight),
          pillGap,
        );
        const columnHeight = starts[starts.length - 1] + pillHeight;
        const { offset } = alignCenter(
          Math.abs(cardEdgeY - corner.y),
          columnHeight,
        );
        const columnY = Math.min(corner.y, cardEdgeY) + offset;

        return (
          <g key={i}>
            {/* line: dashed */}
            <path
              d={d}
              fill="none"
              stroke="var(--line)"
              strokeDasharray={`${dash} ${dashGap}`}
            />

            {/* packet: a small rounded pill that travels from the card into the hub, each line starting at a different time */}
            <rect
              x={-packet.length / 2}
              y={-packet.thickness / 2}
              width={packet.length}
              height={packet.thickness}
              rx={packet.thickness / 2}
              fill="var(--accent)"
            >
              <animateMotion
                path={d}
                rotate="auto"
                dur={`${flowSeconds}s`}
                begin={`-${(i * flowSeconds) / lines.length}s`}
                keyPoints="1;0"
                keyTimes="0;1"
                calcMode="linear"
                repeatCount="indefinite"
              />
            </rect>

            {/* provides */}
            {provides.map((text, j) => (
              <g
                key={j}
                transform={`translate(${to.x - widths[j] / 2}, ${columnY + starts[j]})`}
              >
                <rect
                  width={widths[j]}
                  height={pillHeight}
                  rx={pillHeight / 2}
                  fill="var(--raised)"
                  stroke="var(--accent)"
                />
                <text
                  x={widths[j] / 2}
                  y={pillHeight / 2}
                  fontSize={pillFont}
                  fill="var(--fg)"
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {text}
                </text>
              </g>
            ))}
          </g>
        );
      });

    return { drawing };
  })();

  return (
    <svg
      viewBox={`0 0 ${viewboxWidth} ${viewboxHeight}`}
      style={{ display: "block", width: "100%", height: "100%" }}
    >
      <circle
        r={circle.radius}
        cx={center.centerX}
        cy={center.centerY}
        stroke="red"
      />
      {connectors.drawing()}
      {nodes.drawing()}
      {hubBox.drawing()}
    </svg>
  );
}
