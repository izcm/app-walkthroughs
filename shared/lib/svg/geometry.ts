// the point where a line from the rectangle's center, at `angle`, hits its edge
export const pointOnRectangle = ({
  angle,
  rectangle,
}: {
  angle: number;
  rectangle: {
    centerX: number;
    centerY: number;
    width: number;
    height: number;
  };
}) => {
  const { centerX, centerY, width, height } = rectangle;

  const dx = Math.cos(angle);
  const dy = Math.sin(angle);

  const rx = width * 0.5;
  const ry = height * 0.5;

  // two possible scales, choose the smaller one
  const distance = Math.min(rx / Math.abs(dx), ry / Math.abs(dy));

  return {
    x: centerX + dx * distance,
    y: centerY + dy * distance,
  };
};

// the angles, then the same angles flipped across the 0°–180° line, in reverse order
// [60, 120] → [60, 120, -120, -60]
export const mirrorAngles = (angles: number[]) => [
  ...angles,
  ...angles.map((a) => -a).reverse(),
];
