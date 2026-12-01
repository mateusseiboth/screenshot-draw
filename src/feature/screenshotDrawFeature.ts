import Clutter from "gi://Clutter";
import type St from "gi://St";
import * as Main from "resource:///org/gnome/shell/ui/main.js";

import { isAnnotationAvailable } from "@domain/capture/captureMode";
import { AnnotationBoard } from "@domain/drawing/annotationBoard";
import { resolveOverlayState } from "@domain/drawing/overlayState";
import type { Point } from "@domain/drawing/point";
import { isDrawingTool } from "@domain/drawing/tool";
import { Toolbox } from "@domain/drawing/toolbox";
import { FeatureId } from "@domain/feature/featureId";
import { UndoableFeature } from "@domain/feature/undoableFeature";
import { resolveShortcut } from "@domain/keyboard/shortcuts";
import { captureAnnotatedScreenshot } from "@infra/gnome/annotatedScreenshot";
import { overrideMethod } from "@infra/gnome/methodOverride";
import {
  emitScreenshotTaken,
  modeButtonsOf,
  readCaptureContext,
  requireScreenshotUI,
  type ScreenshotUIInternals,
} from "@infra/gnome/screenshotUIInternals";
import { connectWithUndo } from "@infra/gnome/signals";
import { runCapture } from "@service/captureFlow";
import { dispatchShortcut } from "@service/shortcutDispatcher";
import { createAnnotationLayer } from "@ui/annotationLayer";
import { AnnotationToolbar } from "@ui/annotationToolbar";
import { createPointerCatcher } from "@ui/pointerCatcher";

export type ErrorListener = (error: unknown) => void;

const keyOf = (event: Clutter.Event): string =>
  String.fromCodePoint(Clutter.keysym_to_unicode(event.get_key_symbol()) || 0);

const isControlHeld = (event: Clutter.Event): boolean =>
  (event.get_state() & Clutter.ModifierType.CONTROL_MASK) !== 0;

export class ScreenshotDrawFeature extends UndoableFeature {
  readonly id = FeatureId.SCREENSHOT_DRAW;

  private readonly board = new AnnotationBoard();
  private readonly toolbox = new Toolbox();

  constructor(
    private readonly iconsDir: string,
    private readonly onError: ErrorListener,
  ) {
    super();
  }

  protected apply(): void {
    const ui = requireScreenshotUI();
    const layer = this.mountLayer(ui);
    const catcher = this.mountCatcher(ui);
    const toolbar = this.mountToolbar(ui);
    const sync = (): void => this.syncOverlay(ui, { layer, catcher, toolbar });

    this.undo.push(this.board.subscribe(() => layer.queue_repaint()));
    this.undo.push(this.board.subscribe(() => toolbar.sync()));
    this.undo.push(this.toolbox.subscribe(() => toolbar.sync()));
    this.undo.push(this.toolbox.subscribe(sync));
    [...modeButtonsOf(ui), ui._castButton].forEach((button) =>
      connectWithUndo(this.undo, button, "notify::checked", sync),
    );
    connectWithUndo(this.undo, ui, "notify::visible", sync);
    connectWithUndo(this.undo, Main.layoutManager, "monitors-changed", () =>
      toolbar.resetPosition(),
    );
    connectWithUndo(this.undo, ui, "closed", () => this.resetDrawing());
    connectWithUndo(this.undo, ui, "event", (_actor: St.Widget, event: Clutter.Event) =>
      this.onEvent(ui, event),
    );
    this.overrideSave(ui);
    this.undo.push(() => this.resetDrawing());
    sync();
  }

  private mountLayer(ui: ScreenshotUIInternals): St.DrawingArea {
    const layer = createAnnotationLayer(this.board);
    ui._stageScreenshotContainer.insert_child_above(layer, ui._stageScreenshot);
    this.undo.push(() => layer.destroy());
    return layer;
  }

  private mountCatcher(ui: ScreenshotUIInternals): St.Widget {
    const catcher = createPointerCatcher({
      onBegin: (point) => this.beginStroke(point),
      onMove: (point) => this.board.extend(point),
      onEnd: () => this.board.finish(),
    });
    ui.insert_child_below(catcher, ui._primaryMonitorBin);
    this.undo.push(() => catcher.destroy());
    return catcher;
  }

  private mountToolbar(ui: ScreenshotUIInternals): AnnotationToolbar {
    const toolbar = new AnnotationToolbar({
      toolbox: this.toolbox,
      board: this.board,
      iconsDir: this.iconsDir,
      tooltipHost: ui,
    });
    ui._primaryMonitorBin.add_child(toolbar.actor);
    this.undo.push(() => toolbar.destroy());
    return toolbar;
  }

  private beginStroke(point: Point): void {
    const tool = this.toolbox.tool;
    if (!isDrawingTool(tool)) return;

    this.board.begin(tool, this.toolbox.brush, point);
  }

  private isAvailable(ui: ScreenshotUIInternals): boolean {
    return isAnnotationAvailable(readCaptureContext(ui));
  }

  private syncOverlay(
    ui: ScreenshotUIInternals,
    parts: { layer: St.DrawingArea; catcher: St.Widget; toolbar: AnnotationToolbar },
  ): void {
    const state = resolveOverlayState({
      tool: this.toolbox.tool,
      isAvailable: this.isAvailable(ui),
    });

    parts.toolbar.actor.visible = state.isToolbarVisible;
    parts.layer.visible = state.isDrawingVisible;
    parts.catcher.visible = state.isCapturingPointer;
    parts.catcher.reactive = state.isCapturingPointer;
    ui.set_child_below_sibling(parts.catcher, ui._primaryMonitorBin);
  }

  private onEvent(ui: ScreenshotUIInternals, event: Clutter.Event): boolean {
    if (event.type() !== Clutter.EventType.KEY_PRESS) return Clutter.EVENT_PROPAGATE;
    if (!this.isAvailable(ui)) return Clutter.EVENT_PROPAGATE;

    const shortcut = resolveShortcut({ key: keyOf(event), control: isControlHeld(event) });
    if (!shortcut) return Clutter.EVENT_PROPAGATE;

    dispatchShortcut(shortcut, { toolbox: this.toolbox, board: this.board });
    return Clutter.EVENT_STOP;
  }

  private overrideSave(ui: ScreenshotUIInternals): void {
    const stockSave = ui._saveScreenshot.bind(ui);

    overrideMethod(this.undo, ui, "_saveScreenshot", () =>
      runCapture(
        { hasAnnotations: !this.board.isEmpty, isAvailable: this.isAvailable(ui) },
        {
          stock: stockSave,
          annotated: () => this.saveAnnotated(ui),
          onAnnotatedError: this.onError,
        },
      ),
    );
  }

  private async saveAnnotated(ui: ScreenshotUIInternals): Promise<void> {
    const file = await captureAnnotatedScreenshot(ui, this.board.visibleShapes());
    if (file) emitScreenshotTaken(ui, file);
  }

  private resetDrawing(): void {
    this.board.reset();
    this.toolbox.resetTool();
  }
}
