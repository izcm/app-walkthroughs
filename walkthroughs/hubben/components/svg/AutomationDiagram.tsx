import {
  alignCenter,
  deg,
  glyphStrokeLucide,
  paddedBox,
  pointOnCircle,
  stackWithGaps,
} from "@a2zb/svg";
import { Car, Check, Clock, Database, Mail } from "lucide-react";
import { useId, useRef } from "react";

import { Card } from "@shared/components/svg/Card";
import { Connector } from "@shared/components/svg/Connector";
import { useViewBoxScale } from "@shared/lib/svg/useViewBoxScale";
import { Fade } from "@shared/components/svg/Fade";
import { FadeIn } from "@shared/components/svg/FadeIn";
import { FadeOut } from "@shared/components/svg/FadeOut";

const source = { text: "Innboks", icon: Mail, count: { before: 0, after: 1 } };
const hub = { text: "Database", icon: Database }; // same as the hub in IntegrationDiagram
const result = {
  plate: "AB12345",
  icon: Car,
  status: { pending: "Pending", approved: "Godkjent" },
};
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

  const flowSeconds = 1; // how long one packet takes along a connector

  // source, hub and result side by side, the row centered in the content box
  const row = (() => {
    const boxes = [
      card,
      { width: unit * 2.75, height: unit * 2.75 }, // hub: same size as in IntegrationDiagram
      { width: card.width * 1.1, height: card.height * 2 }, // result: room for the title bar on top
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

  // the chain: each step starts when the one before it ends
  const captionSeconds = 2; // how long the caption shows before it dims
  const captionDimId = useId();
  const countId = useId(); // badge 0 → 1
  const burstsId = useId(); // the last burst
  const drawId = useId(); // connectors drawn in
  const toHubId = useId();
  const toResultId = useId();

  // the caption: 0.7 of a card tall, big enough to read in the video
  const captionCard = (() => {
    const fontSize = Math.max(card.height * 0.7 * 0.45, minCaptionPx / scale); // never under minCaptionPx on screen
    const groupHeight = fontSize / 0.45; // the box grows with the text
    const pad = groupHeight * 0.6;
    const ring = groupHeight * 0.15; // faint accent ring, like the showText box
    // rough width: SVG can't measure text before it's drawn
    const groupWidth = caption.length * fontSize * 0.55 + pad * 2;

    const translateX = contentX + alignCenter(contentWidth, groupWidth).offset; // centered over the row
    const translateY = hubBox.y - card.height - groupHeight; // a card's height of space above the tallest card (now the hub)
    const rx = groupHeight / 4;

    const drawing = () => (
      <Fade
        id={captionDimId}
        x={translateX}
        y={translateY}
        from={1}
        to={0.4}
        begin={captionSeconds}
        seconds={0.4}
      >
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
      </Fade>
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
          <FadeIn
            key={i}
            id={i === bursts.length - 1 ? burstsId : undefined}
            begin={`${countId}.end+${0.2 * i}s`}
            seconds={0.15}
          >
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
        <FadeOut begin={`${captionDimId}.end`} seconds={0.2}>
          <text
            x={centerX}
            y={centerY}
            fontSize={fontSize}
            fill="var(--fg)"
            textAnchor="middle"
            dominantBaseline="central"
          >
            {source.count.before}
          </text>
        </FadeOut>
        <FadeIn id={countId} begin={`${captionDimId}.end`} seconds={0.2}>
          <text
            x={centerX}
            y={centerY}
            fontSize={fontSize}
            fill="var(--fg)"
            textAnchor="middle"
            dominantBaseline="central"
          >
            {source.count.after}
          </text>
        </FadeIn>
      </>
    );

    return { drawing };
  })();

  // the result card: a title bar with window dots, then car and plate, a divider, then the status pill
  const resultCard = (() => {
    const { width, height } = resultBox;
    const barHeight = height * 0.18; // title bar
    const body = height - barHeight; // everything under the bar, about the card's old height
    const pad = body * 0.12;

    // title bar: three window dots on the left
    const dots = (() => {
      const radius = barHeight * 0.125;
      const { starts } = stackWithGaps(
        [0, 1, 2].map(() => radius * 2),
        radius * 1.5,
      );
      const centersX = starts.map((start) => pad + start + radius);

      return { radius, centersX, centerY: barHeight / 2 };
    })();

    // car + plate, the top part of the body
    const top = (() => {
      const groupHeight = body * 0.42;
      const iconSize = groupHeight * 0.5;
      const fontSize = groupHeight * 0.45;

      return { groupHeight, iconSize, fontSize };
    })();

    // status pill, centered in the space under the top part
    const pill = (() => {
      const groupWidth = width - pad * 2;
      const groupHeight = body * 0.34;
      const translateX = pad;
      const translateY =
        top.groupHeight +
        alignCenter(body - top.groupHeight, groupHeight).offset;

      const fontSize = groupHeight * 0.42;
      const icon = {
        cx: groupHeight / 2,
        cy: groupHeight / 2,
        radius: groupHeight * 0.32,
        size: groupHeight * 0.32 * 1.1,
      };

      // the switch to "Godkjent": starts when the second packet arrives
      const switchAt = `${toResultId}.end`;
      const switchSeconds = 0.4;
      // SMIL can't animate to var(--…), so read the colors from the page
      const page = getComputedStyle(document.documentElement);
      const colors = {
        approved: page.getPropertyValue("--accent").trim(),
      };

      return {
        groupWidth,
        groupHeight,
        translateX,
        translateY,
        fontSize,
        icon,
        switchAt,
        switchSeconds,
        colors,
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

        {/* window dots */}
        {dots.centersX.map((cx, i) => (
          <circle
            key={i}
            cx={cx}
            cy={dots.centerY}
            r={dots.radius}
            fill="var(--accent)"
          />
        ))}

        {/* line under the bar */}
        <line
          x1={0}
          x2={width}
          y1={barHeight}
          y2={barHeight}
          stroke="var(--accent)"
          strokeOpacity={0.4}
        />

        {/* body: everything under the bar, drawn from its own (0, 0) */}
        <g transform={`translate(0, ${barHeight})`}>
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
            stroke="var(--muted)"
            strokeOpacity={0.5}
          />

          {/* status pill, drawn from its own (0, 0) */}
          <g transform={`translate(${pill.translateX}, ${pill.translateY})`}>
            <rect
              width={pill.groupWidth}
              height={pill.groupHeight}
              rx={pill.groupHeight / 2}
              fill="var(--raised)"
              stroke="var(--subtle)"
            >
              {/* gray → blue */}
              <animate
                attributeName="stroke"
                to={pill.colors.approved}
                begin={pill.switchAt}
                dur={`${pill.switchSeconds}s`}
                fill="freeze"
              />
            </rect>

            {/* pending: gray clock + text, fades out */}
            <g>
              <animate
                attributeName="opacity"
                from="1"
                to="0"
                begin={pill.switchAt}
                dur={`${pill.switchSeconds}s`}
                fill="freeze"
              />
              <circle
                cx={pill.icon.cx}
                cy={pill.icon.cy}
                r={pill.icon.radius}
                fill="var(--subtle)"
              />
              <Clock
                x={pill.icon.cx - pill.icon.size / 2}
                y={pill.icon.cy - pill.icon.size / 2}
                size={pill.icon.size}
                color="var(--ground)"
                strokeWidth={glyphStrokeLucide(pill.icon.size, 1.5)}
              />
              <text
                x={pill.groupHeight}
                y={pill.groupHeight / 2}
                fontSize={pill.fontSize}
                fill="var(--subtle)"
                dominantBaseline="central"
              >
                {result.status.pending}
              </text>
            </g>

            {/* approved: blue check + text, fades in */}
            <g opacity={0}>
              <animate
                attributeName="opacity"
                from="0"
                to="1"
                begin={pill.switchAt}
                dur={`${pill.switchSeconds}s`}
                fill="freeze"
              />
              <circle
                cx={pill.icon.cx}
                cy={pill.icon.cy}
                r={pill.icon.radius}
                fill="var(--accent)"
              />
              <Check
                x={pill.icon.cx - pill.icon.size / 2}
                y={pill.icon.cy - pill.icon.size / 2}
                size={pill.icon.size}
                color="var(--ground)"
                strokeWidth={glyphStrokeLucide(pill.icon.size, 1.5)}
              />
              <text
                x={pill.groupHeight}
                y={pill.groupHeight / 2}
                fontSize={pill.fontSize}
                fill="var(--fg)"
                dominantBaseline="central"
              >
                {result.status.approved}
              </text>
            </g>
          </g>
        </g>
      </g>
    );

    return { drawing };
  })();

  // source → hub → result: straight lines from one box's right edge to the next box's left edge
  const connectors = (() => {
    const line = (a: typeof sourceBox, b: typeof sourceBox) =>
      `M ${a.x + a.width} ${row.centerY} L ${b.x} ${row.centerY}`;

    const drawing = () => (
      <>
        <Connector
          d={line(sourceBox, hubBox)}
          unit={unit}
          draw={{ id: drawId, begin: `${burstsId}.end`, seconds: 0.7 }}
          trip={{
            id: toHubId,
            seconds: flowSeconds,
            begin: `${drawId}.end`,
            repeat: 1,
          }}
        />
        <Connector
          d={line(hubBox, resultBox)}
          unit={unit}
          draw={{ begin: `${burstsId}.end`, seconds: 0.7 }}
          trip={{
            id: toResultId,
            seconds: flowSeconds,
            begin: `${toHubId}.end + 0.5s`,
            repeat: 1,
          }}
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

      {/* the diagram: dim while the caption is read, brightens as the caption dims */}
      <Fade from={0.4} to={1} begin={`${captionDimId}.begin`} seconds={0.4}>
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
      </Fade>
    </svg>
  );
}
