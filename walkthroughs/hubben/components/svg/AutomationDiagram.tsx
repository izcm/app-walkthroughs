import {
  alignCenter,
  deg,
  glyphStrokeLucide,
  paddedBox,
  pointOnCircle,
  stackWithGaps,
} from "@a2zb/svg";
import { Car, Check, Database, Mail } from "lucide-react";
import { useId, useRef } from "react";

import { Card } from "@shared/components/svg/Card";
import { Connector } from "@shared/components/svg/Connector";
import { useViewBoxScale } from "@shared/lib/svg/useViewBoxScale";
import { FadeIn } from "@shared/components/svg/FadeIn";

const source = { text: "Innboks", icon: Mail, count: 1 };
const hub = { text: "Hubben", icon: Database };
const result = { plate: "AB12345", icon: Car, status: "Godkjent" };
const caption = "Hubben leser e-postene og oppdaterer status automatisk.";

// an email comes in, Hubben handles it, the car is approved
export function AutomationStep() {
  const viewboxWidth = 800;
  const viewboxHeight = 450;

  const svgRef = useRef<SVGSVGElement>(null);
  const scale = useViewBoxScale(svgRef, viewboxWidth, viewboxHeight);
  const minCaptionPx = 16; // smallest caption text on screen

  const { contentX, contentY, contentWidth, contentHeight, unit } = paddedBox(
    viewboxWidth,
    viewboxHeight,
    1,
  );

  // base size, same as the system cards in IntegrationDiagram
  const card = { width: unit * 5, height: unit * 1.5 };

  const flowSeconds = 2; // how long one packet takes along a connector

  // source, hub and result side by side, the row centered in the content box
  const row = (() => {
    const boxes = [
      card,
      { width: card.width * 0.9, height: card.height * 1.25 },
      { width: card.width * 1.1, height: card.height * 1.65 },
    ];
    const gap = card.width * 0.4;

    const { starts } = stackWithGaps(
      boxes.map((b) => b.width),
      gap,
    );
    const rowWidth = starts[starts.length - 1] + boxes[boxes.length - 1].width;
    const { offset: rowX } = alignCenter(contentWidth, rowWidth);
    const centerY = contentY + contentHeight / 2;

    const placed = boxes.map((b, i) => ({
      ...b,
      x: contentX + rowX + starts[i],
      y: centerY - b.height / 2,
    }));

    return { placed, centerY };
  })();

  const [sourceBox, hubBox, resultBox] = row.placed;

  // the caption: half a card tall, so the diagram stays the focus
  const captionCard = (() => {
    const fontSize = Math.max(card.height * 0.5 * 0.45, minCaptionPx / scale); // never under minCaptionPx on screen
    const groupHeight = fontSize / 0.45; // the box grows with the text
    const pad = groupHeight * 0.6;
    const ring = groupHeight * 0.15; // faint accent ring, like the showText box
    // rough width: SVG can't measure text before it's drawn
    const groupWidth = caption.length * fontSize * 0.55 + pad * 2;

    const translateX = contentX + alignCenter(contentWidth, groupWidth).offset; // centered over the row
    const translateY = resultBox.y - card.height - groupHeight; // a card's height of space above the tallest card
    const rx = groupHeight / 4;

    const drawing = () => (
      <g transform={`translate(${translateX}, ${translateY})`}>
        {/* ring */}
        <rect
          width={groupWidth}
          height={groupHeight}
          rx={rx}
          fill="none"
          stroke="var(--accent)"
          strokeOpacity={0.1}
          strokeWidth={ring}
        />

        {/* box */}
        <rect
          width={groupWidth}
          height={groupHeight}
          stroke="var(--accent)"
          strokeOpacity={0.5}
          fill="var(--raised)"
          rx={rx}
        />

        {/* text */}
        <text
          x={groupWidth / 2}
          y={groupHeight / 2}
          fontSize={fontSize}
          fill="var(--fg)"
          textAnchor="middle"
          dominantBaseline="central"
        >
          {caption}
        </text>
      </g>
    );

    return { drawing }; // nothing else uses its geometry
  })();

  // the count on the source card's top-right corner, three short lines bursting out of it
  const badge = (() => {
    const radius = card.height * 0.2;
    const centerX = sourceBox.x + sourceBox.width - radius * 1.5;
    const centerY = sourceBox.y;
    const fontSize = radius * 1.2;

    const bursts = [-80, -45, -10].map(deg).map((angle) => ({
      from: pointOnCircle({
        angle,
        circle: { centerX, centerY, radius: radius * 1.5 },
      }),
      to: pointOnCircle({
        angle,
        circle: { centerX, centerY, radius: radius * 2.2 },
      }),
    }));

    const drawing = () => (
      <>
        {/* bursts */}
        {bursts.map(({ from, to }, i) => (
          <FadeIn key={i} begin={0.5 * i} seconds={0.25}>
            <line
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke="var(--accent-strong)"
              strokeLinecap="round"
            />
          </FadeIn>
        ))}

        {/* count */}
        <circle
          cx={centerX}
          cy={centerY}
          r={radius}
          fill="var(--raised)"
          stroke="var(--accent-strong)"
        />
        <text
          x={centerX}
          y={centerY}
          fontSize={fontSize}
          fill="var(--fg)"
          textAnchor="middle"
          dominantBaseline="central"
        >
          {source.count}
        </text>
      </>
    );

    return { drawing };
  })();

  // the result card: car and plate on top, a divider, then the status pill
  const resultCard = (() => {
    const { width, height } = resultBox;
    const pad = height * 0.12;

    // car + plate, the top part of the card
    const top = (() => {
      const groupHeight = height * 0.42;
      const iconSize = groupHeight * 0.5;
      const fontSize = groupHeight * 0.45;

      return { groupHeight, iconSize, fontSize };
    })();

    // status pill, centered in the space under the top part
    const pill = (() => {
      const groupWidth = width - pad * 2;
      const groupHeight = height * 0.34;
      const translateX = pad;
      const translateY =
        top.groupHeight +
        alignCenter(height - top.groupHeight, groupHeight).offset;

      const fontSize = groupHeight * 0.42;
      const check = {
        cx: groupHeight / 2,
        cy: groupHeight / 2,
        radius: groupHeight * 0.32,
        size: groupHeight * 0.32 * 1.1,
      };

      return {
        groupWidth,
        groupHeight,
        translateX,
        translateY,
        fontSize,
        check,
      };
    })();

    const { icon: CarIcon } = result;

    const drawing = () => (
      <g transform={`translate(${resultBox.x}, ${resultBox.y})`}>
        {/* card */}
        <rect
          width={width}
          height={height}
          stroke="var(--accent)"
          fill="var(--raised)"
          rx={height / 8}
        />

        {/* car */}
        <CarIcon
          x={pad}
          y={(top.groupHeight - top.iconSize) / 2}
          size={top.iconSize}
          color="var(--accent)"
          strokeWidth={glyphStrokeLucide(top.iconSize)}
        />

        {/* plate */}
        <text
          x={pad * 2 + top.iconSize}
          y={top.groupHeight / 2}
          fontSize={top.fontSize}
          fill="var(--fg)"
          dominantBaseline="central"
        >
          {result.plate}
        </text>

        {/* divider */}
        <line
          x1={pad}
          x2={width - pad}
          y1={top.groupHeight}
          y2={top.groupHeight}
          stroke="var(--line)"
        />

        {/* status pill, drawn from its own (0, 0) */}
        <g transform={`translate(${pill.translateX}, ${pill.translateY})`}>
          <rect
            width={pill.groupWidth}
            height={pill.groupHeight}
            rx={pill.groupHeight / 2}
            fill="var(--raised)"
            stroke="var(--accent)"
          />

          {/* check */}
          <circle
            cx={pill.check.cx}
            cy={pill.check.cy}
            r={pill.check.radius}
            fill="var(--accent)"
          />
          <Check
            x={pill.check.cx - pill.check.size / 2}
            y={pill.check.cy - pill.check.size / 2}
            size={pill.check.size}
            color="var(--ground)"
            strokeWidth={glyphStrokeLucide(pill.check.size, 1.5)}
          />

          {/* status */}
          <text
            x={pill.groupHeight}
            y={pill.groupHeight / 2}
            fontSize={pill.fontSize}
            fill="var(--fg)"
            dominantBaseline="central"
          >
            {result.status}
          </text>
        </g>
      </g>
    );

    return { drawing };
  })();

  // source → hub → result: straight lines from one box's right edge to the next box's left edge
  const connectors = (() => {
    const line = (a: typeof sourceBox, b: typeof sourceBox) =>
      `M ${a.x + a.width} ${row.centerY} L ${b.x} ${row.centerY}`;

    const toHubId = useId();

    const drawing = () => (
      <>
        <Connector
          d={line(sourceBox, hubBox)}
          unit={unit}
          draw={{ begin: 0, seconds: 1 }}
          trip={{ id: toHubId, seconds: flowSeconds, begin: "0s", repeat: 1 }}
        />
        <Connector
          d={line(hubBox, resultBox)}
          unit={unit}
          draw={{ begin: 0, seconds: 1 }}
          trip={{ seconds: flowSeconds, begin: `${toHubId}.end`, repeat: 1 }}
        />
      </>
    );

    return { drawing };
  })();

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${viewboxWidth} ${viewboxHeight}`}
      overflow="visible"
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        background: "var(--ground)",
      }}
    >
      {captionCard.drawing()}
      {connectors.drawing()}

      {/* source */}
      <g transform={`translate(${sourceBox.x}, ${sourceBox.y})`}>
        <Card
          width={sourceBox.width}
          height={sourceBox.height}
          icon={source.icon}
          text={source.text}
        />
      </g>

      {badge.drawing()}

      {/* hub */}
      <g transform={`translate(${hubBox.x}, ${hubBox.y})`}>
        <Card
          variant="stacked"
          width={hubBox.width}
          height={hubBox.height}
          icon={hub.icon}
          text={hub.text}
        />
      </g>

      {resultCard.drawing()}
    </svg>
  );
}
