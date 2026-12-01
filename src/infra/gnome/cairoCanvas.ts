import Cairo from "cairo";

import type { Point } from "@domain/drawing/point";
import type { Canvas, Rgba } from "@domain/render/canvas";

const FULL_TURN = 2 * Math.PI;
const MIN_RADIUS = 0.5;

export class CairoCanvas implements Canvas {
  constructor(private readonly context: Cairo.Context) {
    context.setLineCap(Cairo.LineCap.ROUND);
    context.setLineJoin(Cairo.LineJoin.ROUND);
  }

  setSource({ red, green, blue, alpha }: Rgba): void {
    this.context.setSourceRGBA(red, green, blue, alpha);
  }

  setLineWidth(width: number): void {
    this.context.setLineWidth(width);
  }

  moveTo({ x, y }: Point): void {
    this.context.moveTo(x, y);
  }

  lineTo({ x, y }: Point): void {
    this.context.lineTo(x, y);
  }

  closePath(): void {
    this.context.closePath();
  }

  ellipse({ x, y }: Point, radiusX: number, radiusY: number): void {
    this.context.save();
    this.context.newSubPath();
    this.context.translate(x, y);
    this.context.scale(Math.max(radiusX, MIN_RADIUS), Math.max(radiusY, MIN_RADIUS));
    this.context.arc(0, 0, 1, 0, FULL_TURN);
    this.context.restore();
  }

  stroke(): void {
    this.context.stroke();
  }

  fill(): void {
    this.context.fill();
  }
}
