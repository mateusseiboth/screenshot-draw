export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface ExportTransform {
  readonly scaleX: number;
  readonly scaleY: number;
  readonly translateX: number;
  readonly translateY: number;
}

export const exportTransform = (
  region: Rect,
  pixelWidth: number,
  pixelHeight: number,
): ExportTransform => ({
  scaleX: pixelWidth / region.width,
  scaleY: pixelHeight / region.height,
  translateX: -region.x,
  translateY: -region.y,
});
