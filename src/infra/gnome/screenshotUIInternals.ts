import type Clutter from "gi://Clutter";
import type Gio from "gi://Gio";
import type Shell from "gi://Shell";
import type St from "gi://St";
import * as Main from "resource:///org/gnome/shell/ui/main.js";

import { CaptureMode, type CaptureContext } from "@domain/capture/captureMode";

export class ShellShapeError extends Error {
  constructor(part: string) {
    super(`GNOME Shell internals changed: ${part} not found.`);
    this.name = new.target.name;
  }
}

export type Geometry = [number, number, number, number];

export interface ScreenshotUIInternals extends St.Widget {
  readonly _stageScreenshotContainer: St.Widget;
  readonly _stageScreenshot: St.Widget;
  readonly _cursor: St.Widget;
  readonly _primaryMonitorBin: St.Widget;
  readonly _selectionButton: St.Button;
  readonly _screenButton: St.Button;
  readonly _windowButton: St.Button;
  readonly _castButton: St.Button;
  readonly _scale: number;
  readonly _cursorScale: number;
  readonly _shooter: Shell.Screenshot | null;
  _saveScreenshot(): Promise<void>;
  _getSelectedGeometry(rescale: boolean): Geometry;
}

const REQUIRED_ACTORS = [
  "_stageScreenshotContainer",
  "_stageScreenshot",
  "_cursor",
  "_primaryMonitorBin",
  "_selectionButton",
  "_screenButton",
  "_windowButton",
  "_castButton",
] as const;

const REQUIRED_METHODS = ["_saveScreenshot", "_getSelectedGeometry"] as const;

const requireActor = (ui: Record<string, unknown>, name: string): void => {
  if (ui[name] instanceof Object && "add_child" in (ui[name] as object)) return;
  throw new ShellShapeError(`ScreenshotUI.${name}`);
};

const requireMethod = (ui: Record<string, unknown>, name: string): void => {
  if (typeof ui[name] === "function") return;
  throw new ShellShapeError(`ScreenshotUI.${name}()`);
};

export const requireScreenshotUI = (): ScreenshotUIInternals => {
  const ui = Main.screenshotUI as Record<string, unknown> | null;
  if (!ui) throw new ShellShapeError("Main.screenshotUI");

  REQUIRED_ACTORS.forEach((name) => requireActor(ui, name));
  REQUIRED_METHODS.forEach((name) => requireMethod(ui, name));
  return ui as unknown as ScreenshotUIInternals;
};

const MODE_BUTTONS: Record<CaptureMode, (ui: ScreenshotUIInternals) => St.Button> = {
  [CaptureMode.SELECTION]: (ui) => ui._selectionButton,
  [CaptureMode.SCREEN]: (ui) => ui._screenButton,
  [CaptureMode.WINDOW]: (ui) => ui._windowButton,
};

export const modeButtonsOf = (ui: ScreenshotUIInternals): St.Button[] =>
  Object.values(MODE_BUTTONS).map((buttonOf) => buttonOf(ui));

const readCaptureMode = (ui: ScreenshotUIInternals): CaptureMode =>
  (Object.entries(MODE_BUTTONS) as [CaptureMode, (ui: ScreenshotUIInternals) => St.Button][]).find(
    ([, buttonOf]) => buttonOf(ui).checked,
  )?.[0] ?? CaptureMode.SELECTION;

export const readCaptureContext = (ui: ScreenshotUIInternals): CaptureContext => ({
  mode: readCaptureMode(ui),
  isScreencast: ui._castButton.checked,
});

export const asTextureContent = (content: Clutter.Content | null): Clutter.TextureContent | null =>
  content && "get_texture" in content ? (content as Clutter.TextureContent) : null;

interface SignalEmitter {
  emit(signal: string, ...args: unknown[]): void;
}

export const emitScreenshotTaken = (ui: ScreenshotUIInternals, file: Gio.File): void =>
  (ui as unknown as SignalEmitter).emit("screenshot-taken", file);
