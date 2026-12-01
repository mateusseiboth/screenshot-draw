import type { Brush } from "@domain/drawing/brush";
import { parseHex } from "@domain/drawing/palette";
import type { Point } from "@domain/drawing/point";
import type { Shape } from "@domain/drawing/shape";
import { type DrawingTool, Tool } from "@domain/drawing/tool";
import {
  arrowGeometry,
  ellipseOf,
  rectangleCorners,
  triangleOf,
} from "@domain/geometry/shapeGeometry";
import type { Canvas } from "@domain/render/canvas";

type ShapeRenderer = (canvas: Canvas, shape: Shape) => void;

const HIGHLIGHTER_ALPHA = 0.35;
const HIGHLIGHTER_WIDTH_FACTOR = 3;

const applyBrush = (canvas: Canvas, brush: Readonly<Brush>, alpha = 1, widthFactor = 1): void => {
  canvas.setSource({ ...parseHex(brush.color), alpha });
  canvas.setLineWidth(brush.size * widthFactor);
};

const tracePolyline = (canvas: Canvas, points: readonly Point[]): void => {
  const [first, ...rest] = points;
  if (!first) return;

  canvas.moveTo(first);
  (rest.length > 0 ? rest : [first]).forEach((point) => canvas.lineTo(point));
};

const tracePolygon = (canvas: Canvas, points: readonly Point[]): void => {
  tracePolyline(canvas, points);
  canvas.closePath();
};

const paintArea = (canvas: Canvas, brush: Readonly<Brush>): void =>
  brush.filled ? canvas.fill() : canvas.stroke();

const endpointsOf = ({ points }: Shape): [Point, Point] => {
  const start = points[0] ?? { x: 0, y: 0 };
  return [start, points.at(-1) ?? start];
};

const renderPen: ShapeRenderer = (canvas, shape) => {
  applyBrush(canvas, shape.brush);
  tracePolyline(canvas, shape.points);
  canvas.stroke();
};

const renderHighlighter: ShapeRenderer = (canvas, shape) => {
  applyBrush(canvas, shape.brush, HIGHLIGHTER_ALPHA, HIGHLIGHTER_WIDTH_FACTOR);
  tracePolyline(canvas, shape.points);
  canvas.stroke();
};

const renderLine: ShapeRenderer = (canvas, shape) => {
  applyBrush(canvas, shape.brush);
  tracePolyline(canvas, endpointsOf(shape));
  canvas.stroke();
};

const renderArrow: ShapeRenderer = (canvas, shape) => {
  const [start, end] = endpointsOf(shape);
  const arrow = arrowGeometry(start, end, shape.brush.size);

  applyBrush(canvas, shape.brush);
  tracePolyline(canvas, [start, arrow.shaftEnd]);
  canvas.stroke();
  tracePolygon(canvas, arrow.head);
  canvas.fill();
};

const polygonRenderer =
  (cornersOf: (start: Point, end: Point) => readonly Point[]): ShapeRenderer =>
  (canvas, shape) => {
    applyBrush(canvas, shape.brush);
    tracePolygon(canvas, cornersOf(...endpointsOf(shape)));
    paintArea(canvas, shape.brush);
  };

const renderEllipse: ShapeRenderer = (canvas, shape) => {
  const { center, radiusX, radiusY } = ellipseOf(...endpointsOf(shape));

  applyBrush(canvas, shape.brush);
  canvas.ellipse(center, radiusX, radiusY);
  paintArea(canvas, shape.brush);
};

const RENDERERS: Record<DrawingTool, ShapeRenderer> = {
  [Tool.PEN]: renderPen,
  [Tool.HIGHLIGHTER]: renderHighlighter,
  [Tool.LINE]: renderLine,
  [Tool.ARROW]: renderArrow,
  [Tool.RECTANGLE]: polygonRenderer(rectangleCorners),
  [Tool.ELLIPSE]: renderEllipse,
  [Tool.TRIANGLE]: polygonRenderer(triangleOf),
};

export const renderShapes = (canvas: Canvas, shapes: readonly Shape[]): void =>
  shapes.forEach((shape) => RENDERERS[shape.tool](canvas, shape));
