import { ReactNode, useLayoutEffect, useRef } from "react";

export type FadeProps = {
  id?: string; // so others can start from it: `${id}.end`
  x?: number;
  y?: number;
  begin?: number | string; // seconds after it's added, or a SMIL begin like `${id}.end`
  seconds: number; // how long the fade takes
  children: ReactNode;
};

// places its content at (x, y) and fades its opacity from `from` to `to`, `begin` seconds after it's added
export function Fade({
  id,
  x = 0,
  y = 0,
  begin = 0,
  seconds,
  from,
  to,
  children,
}: FadeProps & { from: number; to: number }) {
  const fadeRef = useRef<SVGAnimateElement>(null);

  // SMIL begin counts from when the <svg> appeared: start the fade from when this mounts
  useLayoutEffect(() => {
    if (typeof begin === "number") fadeRef.current?.beginElementAt(begin);
  }, []);

  // opacity `from` until the fade starts
  return (
    <g opacity={from} transform={`translate(${x}, ${y})`}>
      <animate
        ref={fadeRef}
        id={id}
        attributeName="opacity"
        from={from}
        to={to}
        begin={typeof begin === "number" ? "indefinite" : begin}
        dur={`${seconds}s`}
        fill="freeze"
      />
      {children}
    </g>
  );
}
