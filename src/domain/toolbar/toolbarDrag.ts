import type { Rect } from "@domain/capture/exportFrame";
import type { Point } from "@domain/drawing/point";

export interface Size {
  readonly width: number;
  readonly height: number;
}

export interface ToolbarDrag {
  readonly startOffset: Point;
  readonly pointerStart: Point;
  readonly pointer: Point;
  readonly home: Rect;
  readonly bounds: Size;
}

export const NO_OFFSET: Point = { x: 0, y: 0 };

const clamp = (value: number, min: number, max: number): number => {
  const clamped = Math.max(min, Math.min(value, max));
  return Number.isFinite(clamped) ? clamped : 0;
};

export const clampOffset = (offset: Point, home: Rect, bounds: Size): Point => ({
  x: clamp(offset.x, -home.x, bounds.width - home.x - home.width),
  y: clamp(offset.y, -home.y, bounds.height - home.y - home.height),
});

export const dragOffset = ({ startOffset, pointerStart, pointer, home, bounds }: ToolbarDrag) =>
  clampOffset(
    {
      x: startOffset.x + pointer.x - pointerStart.x,
      y: startOffset.y + pointer.y - pointerStart.y,
    },
    home,
    bounds,
  );
