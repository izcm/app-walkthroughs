// dashed line with a small rounded pill moving from the start of the path to its end
export function Connector({
  d,
  unit,
  seconds,
}: {
  d: string;
  unit: number;
  seconds: number; // one trip along the path
}) {
  const dash = unit * 0.2;
  const dashGap = unit * 0.15;
  const packet = { length: unit * 0.3, thickness: unit * 0.08 };

  return (
    <>
      {/* line: dashed */}
      <path
        d={d}
        fill="none"
        stroke="var(--line)"
        strokeDasharray={`${dash} ${dashGap}`}
      />

      {/* packet */}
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
          dur={`${seconds}s`}
          calcMode="linear"
          repeatCount="indefinite"
        />
      </rect>
    </>
  );
}
