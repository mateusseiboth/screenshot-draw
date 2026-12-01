import { distanceBetween, type Point } from "@domain/drawing/point";

export interface ArrowGeometry {
  readonly shaftEnd: Point;
  readonly head: readonly [Point, Point, Point];
}

export interface EllipseGeometry {
  readonly center: Point;
  readonly radiusX: number;
  readonly radiusY: number;
}

const MIN_HEAD_LENGTH = 14;
const HEAD_LENGTH_PER_SIZE = 4;
const HEAD_HALF_WIDTH_RATIO = 0.6;

const headLengthOf = (size: number, length: number): number =>
  Math.min(length, Math.max(MIN_HEAD_LENGTH, size * HEAD_LENGTH_PER_SIZE));

export const arrowGeometry = (start: Point, end: Point, size: number): ArrowGeometry => {
  const length = distanceBetween(start, end) || 1;
  const unitX = (end.x - start.x) / length;
  const unitY = (end.y - start.y) / length;
  const headLength = headLengthOf(size, length);
  const halfWidth = headLength * HEAD_HALF_WIDTH_RATIO;
  const base = { x: end.x - unitX * headLength, y: end.y - unitY * headLength };

  return {
    shaftEnd: base,
    head: [
      end,
      { x: base.x - unitY * halfWidth, y: base.y + unitX * halfWidth },
      { x: base.x + unitY * halfWidth, y: base.y - unitX * halfWidth },
    ],
  };
};

export const rectangleCorners = (start: Point, end: Point): readonly Point[] => [
  start,
  { x: end.x, y: start.y },
  end,
  { x: start.x, y: end.y },
];

export const triangleOf = (start: Point, end: Point): readonly Point[] => [
  { x: (start.x + end.x) / 2, y: start.y },
  end,
  { x: start.x, y: end.y },
];

export const ellipseOf = (start: Point, end: Point): EllipseGeometry => ({
  center: { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 },
  radiusX: Math.abs(end.x - start.x) / 2,
  radiusY: Math.abs(end.y - start.y) / 2,
});
