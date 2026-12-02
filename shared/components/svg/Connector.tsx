import { useEffect, useId, useLayoutEffect, useRef } from "react";

// dashed line that draws in, with a small rounded pill moving from the start of the path to its end
export function Connector({
  d,
  unit,
  draw,
  trip,
}: {
  d: string;
  unit: number;
  draw: { id?: string; begin: number | string; seconds: number }; // the line drawing in: seconds after it's added or a SMIL begin, how long it takes
  trip: {
    id?: string;
    begin: string;
    seconds: number;
    repeat?: number | "indefinite";
  };
}) {
  const maskId = useId();
  const dash = unit * 0.2;
  const dashGap = unit * 0.15;
  const packet = { length: unit * 0.3, thickness: unit * 0.08 };

  const ownDrawId = useId();
  const drawId = draw.id ?? ownDrawId;

  const ownTripId = useId();
  const tripId = trip.id ?? ownTripId;

  const drawRef = useRef<SVGAnimateElement>(null);

  // SMIL begin counts from when the <svg> appeared: start the draw from when this connector mounts
  useLayoutEffect(() => {
    if (typeof draw.begin === "number")
      drawRef.current?.beginElementAt(draw.begin);
  }, []);

  return (
    <>
      {/* reveal: a solid white stroke that draws in (white = show) */}
      <mask id={maskId} maskUnits="userSpaceOnUse">
        <path
          d={d}
          fill="none"
          stroke="white"
          strokeWidth={unit * 0.2}
          pathLength={100}
          strokeDasharray="100"
          strokeDashoffset="100"
        >
          <animate
            ref={drawRef}
            attributeName="stroke-dashoffset"
            id={drawId}
            from="100"
            to="0"
            begin={typeof draw.begin === "number" ? "indefinite" : draw.begin}
            dur={`${draw.seconds}s`}
            fill="freeze"
          />
        </path>
      </mask>

      {/* line: dashed, only visible where the reveal has drawn */}
      <path
        d={d}
        fill="none"
        stroke="var(--line)"
        strokeDasharray={`${dash} ${dashGap}`}
        mask={`url(#${maskId})`}
      />

      {/* packet */}
      <rect
        x={-packet.length / 2}
        y={-packet.thickness / 2}
        width={packet.length}
        height={packet.thickness}
        rx={packet.thickness / 2}
        fill="var(--accent)"
        visibility="hidden"
      >
        <animateMotion
          id={tripId}
          path={d}
          rotate="auto"
          dur={`${trip.seconds}s`}
          calcMode="linear"
          repeatCount={trip.repeat ?? "indefinite"}
          begin={trip.begin}
        />

        <set
          attributeName="visibility"
          to="visible"
          begin={`${tripId}.begin`}
          end={`${tripId}.end`}
        />
      </rect>
    </>
  );
}
