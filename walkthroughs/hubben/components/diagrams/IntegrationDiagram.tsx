import {
  alignCenter,
  deg,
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
import { surroundLayout } from "../svg/layouts/surroundLayout";
import { useState } from "react";
import { Card } from "./Card";
import { Connector } from "./Connector";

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
  { title: "Innboks", icon: Mail, provides: ["Verkstedsresultater"] },
  { title: "Excel-ark", icon: FileSpreadsheet, provides: ["Leiekontrakter"] },
  { title: "Vegvesen", icon: Car, provides: ["Kjøretøy", "EU-kontroller"] },
  { title: "PowerOffice", icon: Briefcase, provides: ["Ansatte"] },
];

// a hub in the middle, the systems evenly around it
export function IntegrationDiagram({
  hub = defaultHub,
  systems = defaultSystems,
  initialVisibleCount,
  hideIncrementBtn = false,
}: {
  hub?: Hub;
  systems?: System[];
  initialVisibleCount?: number; // how many systems show at first, all of them if not given
  hideIncrementBtn?: boolean; // invisible but still clickable by the test
}) {
  const viewboxWidth = 800;
  const viewboxHeight = 450;

  const [visibleCount, setVisibleCount] = useState(
    initialVisibleCount ?? systems.length,
  );
  // fade systems in only when they're revealed one by one
  const fadeIn = initialVisibleCount === undefined ? undefined : "fade-in";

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

    const items = surroundLayout({
      bounds,
      itemSize,
      shape: "box",
      radialLayout: { values: systems.map(() => 1) },
    });

    // only the systems shown so far; the layout still places all of them
    const visibleItems = items.slice(0, visibleCount);

    const drawing = () =>
      visibleItems.map((pos, i) => {
        const { title, icon } = systems[i];
        const x = contentX + pos.x - itemSize.width / 2;
        const y = contentY + pos.y - itemSize.height / 2;

        return (
          <g key={i} className={fadeIn} transform={`translate(${x}, ${y})`}>
            <Card
              width={itemSize.width}
              height={itemSize.height}
              icon={icon}
              text={title}
            />
          </g>
        );
      });
    return { drawing, items, visibleItems, itemSize };
  })();

  const hubBox = (() => {
    const size = {
      width: unit * 3,
      height: unit * 3,
    };

    const { centerX, centerY } = circle;

    const angles = mirrorAngles([30, 150]).map(deg);

    const { width, height } = size;
    // const scale =
    const hubOuts = nodes.items.map((item, i) =>
      pointOnRectangle({
        angle: angles[i],
        rectangle: { centerX, centerY, width, height },
      }),
    );

    const drawing = () => (
      <g
        transform={`translate(${centerX - width / 2}, ${centerY - height / 2})`}
      >
        <Card
          variant="stacked"
          width={width}
          height={height}
          icon={hub.icon}
          text={hub.label}
        />
      </g>
    );

    return { drawing, hubOuts };
  })();

  const connectors = (() => {
    // same order: hubOuts[i] belongs to nodes.visibleItems[i]
    const lines = nodes.visibleItems.map((item, i) => ({
      from: hubBox.hubOuts[i],
      to: { x: contentX + item.x, y: contentY + item.y }, // node center, hidden under the card
      provides: systems[i].provides,
    }));

    // straight lines with only the corner rounded: 0 = sharp L
    const cornerRadius = unit * 0.5;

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
        const d = roundedCornerPath(to, corner, from, cornerRadius); // card → hub, the way the packet moves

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
          <g key={i} className={fadeIn}>
            <Connector d={d} unit={unit} seconds={flowSeconds} />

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
    <div style={{ width: "100%", height: "100%", background: "var(--ground)" }}>
      <button
        style={{ opacity: hideIncrementBtn ? 0 : 1 }}
        data-testid="next-system"
        onClick={() => setVisibleCount((n) => (n + 1) % (systems.length + 1))}
      >
        Show next system
      </button>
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
    </div>
  );
}
