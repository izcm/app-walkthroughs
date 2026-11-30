import {
  alignCenter,
  deg,
  glyphStrokeLucide,
  paddedBox,
  pointOnCircle,
  stackWithGaps,
} from "@a2zb/svg";
import { Car, Check, Database, Mail } from "lucide-react";
import { useRef } from "react";

import { Card } from "./Card";
import { Connector } from "./Connector";
import { useViewBoxScale } from "./useViewBoxScale";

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

  const flowSeconds = 3; // how long one packet takes along a connector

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

    return { groupWidth, groupHeight, translateX, translateY, fontSize, ring };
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

    return { centerX, centerY, radius, fontSize, bursts };
  })();

  // the result card: car and plate on top, a divider, then the status pill
  const resultCard = (() => {
    const { width, height } = resultBox;
    const pad = height * 0.12;

    const topHeight = height * 0.42;
    const iconSize = topHeight * 0.5;
    const fontSize = topHeight * 0.45;

    const pill = { width: width - pad * 2, height: height * 0.34 };
    const { offset } = alignCenter(height - topHeight, pill.height);
    const pillY = topHeight + offset;
    const checkRadius = pill.height * 0.32;
    const checkSize = checkRadius * 1.1;
    const pillFont = pill.height * 0.42;

    return {
      width,
      height,
      pad,
      topHeight,
      iconSize,
      fontSize,
      pill,
      pillY,
      checkRadius,
      checkSize,
      pillFont,
    };
  })();

  // straight line from one box's right edge to the next box's left edge
  const line = (a: typeof sourceBox, b: typeof sourceBox) =>
    `M ${a.x + a.width} ${row.centerY} L ${b.x} ${row.centerY}`;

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
      {/* caption */}
      <g
        transform={`translate(${captionCard.translateX}, ${captionCard.translateY})`}
      >
        {(() => {
          const { groupWidth, groupHeight, fontSize, ring } = captionCard;
          const rx = groupHeight / 4;
          return (
            <>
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
            </>
          );
        })()}
      </g>

      {/* connectors */}
      <Connector
        d={line(sourceBox, hubBox)}
        unit={unit}
        seconds={flowSeconds}
      />
      <Connector
        d={line(hubBox, resultBox)}
        unit={unit}
        seconds={flowSeconds}
      />

      {/* source */}
      <g transform={`translate(${sourceBox.x}, ${sourceBox.y})`}>
        <Card
          width={sourceBox.width}
          height={sourceBox.height}
          icon={source.icon}
          text={source.text}
        />
      </g>

      {/* badge */}
      {(() => {
        const { centerX: cx, centerY: cy, radius: r, fontSize, bursts } = badge;
        return (
          <>
            {bursts.map(({ from, to }, i) => (
              <line
                key={i}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke="var(--accent-strong)"
                strokeLinecap="round"
              />
            ))}
            <circle
              cx={cx}
              cy={cy}
              r={r}
              fill="var(--raised)"
              stroke="var(--accent-strong)"
            />
            <text
              x={cx}
              y={cy}
              fontSize={fontSize}
              fill="var(--fg)"
              textAnchor="middle"
              dominantBaseline="central"
            >
              {source.count}
            </text>
          </>
        );
      })()}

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

      {/* result */}
      <g transform={`translate(${resultBox.x}, ${resultBox.y})`}>
        {(() => {
          const {
            width,
            height,
            pad,
            topHeight,
            iconSize,
            fontSize,
            pill,
            pillY,
            checkRadius,
            checkSize,
            pillFont,
          } = resultCard;
          const { icon: CarIcon } = result;
          const pillCenterY = pillY + pill.height / 2;
          const checkX = pad + pill.height / 2;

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

              {/* car */}
              <CarIcon
                x={pad}
                y={(topHeight - iconSize) / 2}
                size={iconSize}
                color="var(--accent)"
                strokeWidth={glyphStrokeLucide(iconSize)}
              />

              {/* plate */}
              <text
                x={pad * 2 + iconSize}
                y={topHeight / 2}
                fontSize={fontSize}
                fill="var(--fg)"
                dominantBaseline="central"
              >
                {result.plate}
              </text>

              {/* divider */}
              <line
                x1={pad}
                x2={width - pad}
                y1={topHeight}
                y2={topHeight}
                stroke="var(--line)"
              />

              {/* status pill */}
              <rect
                x={pad}
                y={pillY}
                width={pill.width}
                height={pill.height}
                rx={pill.height / 2}
                fill="var(--raised)"
                stroke="var(--accent)"
              />

              {/* check */}
              <circle
                cx={checkX}
                cy={pillCenterY}
                r={checkRadius}
                fill="var(--accent)"
              />
              <Check
                x={checkX - checkSize / 2}
                y={pillCenterY - checkSize / 2}
                size={checkSize}
                color="var(--ground)"
                strokeWidth={glyphStrokeLucide(checkSize, 1.5)}
              />

              {/* status */}
              <text
                x={pad + pill.height}
                y={pillCenterY}
                fontSize={pillFont}
                fill="var(--fg)"
                dominantBaseline="central"
              >
                {result.status}
              </text>
            </>
          );
        })()}
      </g>
    </svg>
  );
}
