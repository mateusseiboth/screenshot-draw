import type { Brush } from "@domain/drawing/brush";
import { distanceBetween, isSamePoint, type Point } from "@domain/drawing/point";
import { type DrawingTool, Tool } from "@domain/drawing/tool";

export interface Shape {
  readonly tool: DrawingTool;
  readonly brush: Readonly<Brush>;
  readonly points: readonly Point[];
}

interface ShapeKind {
  grow(shape: Shape, point: Point): Shape;
  isVisible(shape: Shape): boolean;
}

const MIN_DRAG = 3;

const FREEHAND: ShapeKind = {
  grow: (shape, point) => {
    const last = shape.points.at(-1);
    if (last && isSamePoint(last, point)) return shape;
    return { ...shape, points: [...shape.points, point] };
  },
  isVisible: (shape) => shape.points.length > 0,
};

const ANCHORED: ShapeKind = {
  grow: (shape, point) => ({ ...shape, points: [...shape.points.slice(0, 1), point] }),
  isVisible: ({ points: [start, end] }) =>
    start !== undefined && end !== undefined && distanceBetween(start, end) >= MIN_DRAG,
};

const SHAPE_KINDS: Record<DrawingTool, ShapeKind> = {
  [Tool.PEN]: FREEHAND,
  [Tool.HIGHLIGHTER]: FREEHAND,
  [Tool.LINE]: ANCHORED,
  [Tool.ARROW]: ANCHORED,
  [Tool.RECTANGLE]: ANCHORED,
  [Tool.ELLIPSE]: ANCHORED,
  [Tool.TRIANGLE]: ANCHORED,
};

export const startShape = (tool: DrawingTool, brush: Brush, point: Point): Shape => ({
  tool,
  brush: { ...brush },
  points: [point],
});

export const growShape = (shape: Shape, point: Point): Shape =>
  SHAPE_KINDS[shape.tool].grow(shape, point);

export const isVisibleShape = (shape: Shape): boolean => SHAPE_KINDS[shape.tool].isVisible(shape);
