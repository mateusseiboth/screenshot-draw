import Cairo from "cairo";
import Cogl from "gi://Cogl";
import GdkPixbuf from "gi://GdkPixbuf";
import Gio from "gi://Gio";
import GLib from "gi://GLib";
import Shell from "gi://Shell";
import St from "gi://St";
import { captureScreenshot } from "resource:///org/gnome/shell/ui/screenshot.js";

import { exportTransform, type Rect } from "@domain/capture/exportFrame";
import type { Shape } from "@domain/drawing/shape";
import { renderShapes } from "@domain/render/renderShape";
import { CairoCanvas } from "@infra/gnome/cairoCanvas";
import {
  asTextureContent,
  type Geometry,
  type ScreenshotUIInternals,
} from "@infra/gnome/screenshotUIInternals";

export class MissingScreenshotError extends Error {
  constructor() {
    super("A imagem da tela não foi capturada.");
    this.name = new.target.name;
  }
}

const toRect = ([x, y, width, height]: Geometry): Rect => ({ x, y, width, height });

const compositeToPixbuf = (
  ...args: Parameters<typeof Shell.Screenshot.composite_to_stream> extends [...infer Head, unknown]
    ? Head
    : never
): Promise<GdkPixbuf.Pixbuf> =>
  new Promise((resolve, reject) => {
    Shell.Screenshot.composite_to_stream(...args, (_source, result) => {
      try {
        const pixbuf = Shell.Screenshot.composite_to_stream_finish(result);
        if (!pixbuf) throw new MissingScreenshotError();
        resolve(pixbuf);
      } catch (error) {
        reject(error);
      }
    });
  });

const compositeRegion = async (ui: ScreenshotUIInternals): Promise<GdkPixbuf.Pixbuf> => {
  const texture = asTextureContent(ui._stageScreenshot.get_content())?.get_texture();
  if (!texture) throw new MissingScreenshotError();

  const [x, y, width, height] = ui._getSelectedGeometry(true);
  const cursorTexture = ui._cursor.visible
    ? (asTextureContent(ui._cursor.get_content())?.get_texture() ?? null)
    : null;
  const stream = Gio.MemoryOutputStream.new_resizable();
  const pixbuf = await compositeToPixbuf(
    texture,
    x,
    y,
    width,
    height,
    ui._scale,
    cursorTexture,
    ui._cursor.x * ui._scale,
    ui._cursor.y * ui._scale,
    ui._cursorScale ?? 1,
    stream,
  );
  stream.close(null);
  return pixbuf;
};

const temporaryPngPath = (): string =>
  GLib.build_filenamev([
    GLib.get_user_runtime_dir(),
    `screenshot-draw-${GLib.uuid_string_random()}.png`,
  ]);

const paintShapes = (shapes: readonly Shape[], region: Rect, width: number, height: number) => {
  const surface = new Cairo.ImageSurface(Cairo.Format.ARGB32, width, height);
  const context = new Cairo.Context(surface);
  const transform = exportTransform(region, width, height);

  context.scale(transform.scaleX, transform.scaleY);
  context.translate(transform.translateX, transform.translateY);
  renderShapes(new CairoCanvas(context), shapes);
  context.$dispose();
  return surface;
};

const readOverlayPixbuf = (surface: Cairo.ImageSurface): GdkPixbuf.Pixbuf => {
  const path = temporaryPngPath();
  try {
    surface.writeToPNG(path);
    return GdkPixbuf.Pixbuf.new_from_file(path);
  } finally {
    surface.finish();
    GLib.unlink(path);
  }
};

const drawOverlay = (base: GdkPixbuf.Pixbuf, shapes: readonly Shape[], region: Rect): void => {
  const overlay = readOverlayPixbuf(paintShapes(shapes, region, base.width, base.height));

  overlay.composite(
    base,
    0,
    0,
    base.width,
    base.height,
    0,
    0,
    1,
    1,
    GdkPixbuf.InterpType.NEAREST,
    255,
  );
};

const textureOf = (pixbuf: GdkPixbuf.Pixbuf): Cogl.Texture => {
  const coglContext = global.stage.context.get_backend().get_cogl_context();
  const image = St.ImageContent.new_with_preferred_size(
    pixbuf.width,
    pixbuf.height,
  ) as St.ImageContent;

  image.set_bytes(
    coglContext,
    pixbuf.read_pixel_bytes(),
    pixbuf.has_alpha ? Cogl.PixelFormat.RGBA_8888 : Cogl.PixelFormat.RGB_888,
    pixbuf.width,
    pixbuf.height,
    pixbuf.rowstride,
  );
  return image.get_texture();
};

export const captureAnnotatedScreenshot = async (
  ui: ScreenshotUIInternals,
  shapes: readonly Shape[],
): Promise<Gio.File | null> => {
  const base = await compositeRegion(ui);

  drawOverlay(base, shapes, toRect(ui._getSelectedGeometry(false)));
  return captureScreenshot(textureOf(base), null, 1, null);
};
