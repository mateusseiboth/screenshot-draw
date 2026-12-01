import type { Point } from "@domain/drawing/point";

export interface Rgba {
  readonly red: number;
  readonly green: number;
  readonly blue: number;
  readonly alpha: number;
}

export interface Canvas {
  setSource(color: Rgba): void;
  setLineWidth(width: number): void;
  moveTo(point: Point): void;
  lineTo(point: Point): void;
  closePath(): void;
  ellipse(center: Point, radiusX: number, radiusY: number): void;
  stroke(): void;
  fill(): void;
}
