import { useId, useState } from "react";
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
import { Card } from "@shared/components/svg/Card";
import { Connector } from "@shared/components/svg/Connector";
import { FadeIn } from "@shared/components/svg/FadeIn";
import { SlideIn } from "@shared/components/svg/SlideIn";
import { mirrorAngles, pointOnRectangle } from "@shared/lib/svg/geometry";
import { surroundLayout } from "@shared/lib/svg/layouts/surroundLayout";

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
  { title: "PowerOffice", icon: Briefcase, provides: ["Ansatte"] },
  { title: "Vegvesen", icon: Car, provides: ["Kjøretøy", "EU-kontroller"] },
  { title: "Excel-ark", icon: FileSpreadsheet, provides: ["Leiekontrakter"] },
  { title: "Innboks", icon: Mail, provides: ["Verkstedsresultater"] },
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
  // packets wait for this: every system shown
  const allVisible = visibleCount === systems.length;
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
      radialLayout: {
        values: systems.map(() => 1),
        startAngle: Math.PI,
        endAngle: Math.PI * 3,
      },
    });

    // only the systems shown so far; the layout still places all of them
    const visibleItems = items.slice(0, visibleCount);

    const drawing = () =>
      visibleItems.map((pos, i) => {
        const { title, icon } = systems[i];
        const x = contentX + pos.x - itemSize.width / 2;
        const y = contentY + pos.y - itemSize.height / 2;

        // nodes above the center come from above the top edge; nodes below it (Excel-ark, Innboks) come from below the bottom edge
        const isBelowCenter = pos.y > contentHeight / 2;
        const startY = isBelowCenter
          ? viewboxHeight - y // card's top starts at the bottom edge
          : -(y + itemSize.height); // card's bottom starts at the top edge

        return (
          <SlideIn key={i} x={x} y={y} startY={startY} className={fadeIn}>
            <Card
              width={itemSize.width}
              height={itemSize.height}
              icon={icon}
              text={title}
            />
          </SlideIn>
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

    const angles = mirrorAngles([30, 150]).map((a) => deg(a) + Math.PI);

    const { width, height } = size;
    // const scale =
    const hubOuts = nodes.items.map((item, i) =>
      pointOnRectangle({
        angle: angles[i],
        rectangle: { centerX, centerY, width, height },
      }),
    );

    // short fade, so the hub doesn't pop in
    const drawing = () => (
      <FadeIn x={centerX - width / 2} y={centerY - height / 2} seconds={0.2}>
        <Card
          variant="stacked"
          width={width}
          height={height}
          icon={hub.icon}
          text={hub.label}
        />
      </FadeIn>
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

    const flowSeconds = 2; // how long one packet takes from card to hub

    const pillHeight = unit * 0.6;
    const pillFont = pillHeight * 0.55;
    const pillPad = pillHeight * 0.5;
    const pillGap = pillHeight * 0.5;
    // rough width: SVG can't measure text before it's drawn
    const pillWidth = (text: string) =>
      text.length * pillFont * 0.55 + pillPad * 2;

    const lastDrawnId = useId();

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
            <Connector
              d={d}
              unit={unit}
              draw={{
                id: i === systems.length - 1 ? lastDrawnId : undefined,
                begin: 0.5,
                seconds: 1,
              }}
              trip={{
                begin: allVisible ? `${lastDrawnId}.end` : "indefinite",
                seconds: flowSeconds,
                repeat: 1,
              }}
            />

            {/* provides */}
            {provides.map((text, j) => (
              <FadeIn
                key={j}
                x={to.x - widths[j] / 2}
                y={columnY + starts[j]}
                begin={1}
                seconds={1}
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
              </FadeIn>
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
