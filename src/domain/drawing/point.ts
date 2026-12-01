export interface Point {
  readonly x: number;
  readonly y: number;
}

export const distanceBetween = (a: Point, b: Point): number => Math.hypot(b.x - a.x, b.y - a.y);

export const isSamePoint = (a: Point, b: Point): boolean => a.x === b.x && a.y === b.y;
