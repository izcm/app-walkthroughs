import { ReactNode, useLayoutEffect, useRef } from "react";

// places its content at (x, y) and fades it in `begin` seconds after it's added
export function FadeIn({
  x = 0,
  y = 0,
  begin = 0,
  seconds,
  children,
}: {
  x?: number;
  y?: number;
  begin?: number; // seconds after it's added
  seconds: number; // how long the fade takes
  children: ReactNode;
}) {
  const fadeRef = useRef<SVGAnimateElement>(null);

  // SMIL begin counts from when the <svg> appeared: start the fade from when this mounts
  useLayoutEffect(() => {
    fadeRef.current?.beginElementAt(begin);
  }, []);

  // opacity 0: hidden until the fade starts
  return (
    <g opacity={0} transform={`translate(${x}, ${y})`}>
      <animate
        ref={fadeRef}
        attributeName="opacity"
        from="0"
        to="1"
        begin="indefinite"
        dur={`${seconds}s`}
        fill="freeze"
      />
      {children}
    </g>
  );
}
