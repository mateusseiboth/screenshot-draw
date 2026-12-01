declare module "resource:///org/gnome/shell/ui/screenshot.js" {
  import type Cogl from "gi://Cogl";
  import type Gio from "gi://Gio";
  import type St from "gi://St";

  export interface ScreenshotCursor {
    texture: Cogl.Texture | null;
    x: number;
    y: number;
    scale: number;
  }

  export function captureScreenshot(
    texture: Cogl.Texture,
    geometry: readonly [number, number, number, number] | null,
    scale: number,
    cursor: ScreenshotCursor | null,
  ): Promise<Gio.File | null>;

  export class Tooltip extends St.Label {
    constructor(widget: St.Widget, params: Partial<St.Label.ConstructorProps>);
  }
}
