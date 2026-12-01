import { ReactNode, useId, useLayoutEffect, useRef } from "react";

// places its content at (x, y) and slides + fades it in from startY when it's added
export function SlideIn({
  x,
  y,
  startY,
  className,
  children,
}: {
  x: number;
  y: number;
  startY: number; // where the slide starts, relative to (x, y)
  className?: string;
  children: ReactNode;
}) {
  const slideId = useId();
  const slideRef = useRef<SVGAnimateTransformElement>(null);

  // SMIL begin counts from when the <svg> appeared: start the slide from when this mounts
  useLayoutEffect(() => {
    slideRef.current?.beginElement();
  }, []);

  return (
    <g className={className} transform={`translate(${x}, ${y})`}>
      <animateTransform
        ref={slideRef}
        id={slideId}
        attributeName="transform"
        type="translate"
        from={`0 ${startY}`}
        to="0 0"
        dur="0.5s"
        begin="indefinite"
        repeatCount="1"
        additive="sum"
      />
      {/* fade: follows the slide */}
      <animate
        attributeName="opacity"
        from={0}
        to={1}
        dur="0.5s"
        begin={`${slideId}.begin`}
        repeatCount="1"
      />
      {children}
    </g>
  );
}
