import Clutter from "gi://Clutter";
import St from "gi://St";

import type { Point } from "@domain/drawing/point";
import { bindToStage } from "@ui/annotationLayer";

export interface PointerStrokeHandlers {
  onBegin(point: Point): void;
  onMove(point: Point): void;
  onEnd(): void;
}

const PRIMARY_BUTTON = 1;

const pointOf = (event: Clutter.Event): Point => {
  const [x, y] = event.get_coords();
  return { x, y };
};

export const createPointerCatcher = (handlers: PointerStrokeHandlers): St.Widget => {
  const catcher = new St.Widget({ reactive: false, visible: false });
  let grab: Clutter.Grab | null = null;

  const release = (): void => {
    grab?.dismiss();
    grab = null;
    handlers.onEnd();
  };

  bindToStage(catcher);
  catcher.set_cursor_type(Clutter.CursorType.CROSSHAIR);

  catcher.connect("button-press-event", (_actor, event: Clutter.Event) => {
    if (event.get_button() !== PRIMARY_BUTTON) return Clutter.EVENT_PROPAGATE;

    grab = global.stage.grab(catcher);
    handlers.onBegin(pointOf(event));
    return Clutter.EVENT_STOP;
  });

  catcher.connect("motion-event", (_actor, event: Clutter.Event) => {
    if (!grab) return Clutter.EVENT_PROPAGATE;

    handlers.onMove(pointOf(event));
    return Clutter.EVENT_STOP;
  });

  catcher.connect("button-release-event", (_actor, event: Clutter.Event) => {
    if (!grab || event.get_button() !== PRIMARY_BUTTON) return Clutter.EVENT_PROPAGATE;

    release();
    return Clutter.EVENT_STOP;
  });

  catcher.connect("destroy", () => grab?.dismiss());
  return catcher;
};
