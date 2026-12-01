import Clutter from "gi://Clutter";

import type { Point } from "@domain/drawing/point";

export interface DragHandlers {
  onBegin(point: Point): void;
  onMove(point: Point): void;
  onEnd(): void;
}

const PRIMARY_BUTTON = 1;

const pointOf = (event: Clutter.Event): Point => {
  const [x, y] = event.get_coords();
  return { x, y };
};

export const trackPrimaryDrag = (actor: Clutter.Actor, handlers: DragHandlers): void => {
  let grab: Clutter.Grab | null = null;

  actor.connect("button-press-event", (_actor, event: Clutter.Event) => {
    if (event.get_button() !== PRIMARY_BUTTON) return Clutter.EVENT_PROPAGATE;

    grab = global.stage.grab(actor);
    handlers.onBegin(pointOf(event));
    return Clutter.EVENT_STOP;
  });

  actor.connect("motion-event", (_actor, event: Clutter.Event) => {
    if (!grab) return Clutter.EVENT_PROPAGATE;

    handlers.onMove(pointOf(event));
    return Clutter.EVENT_STOP;
  });

  actor.connect("button-release-event", (_actor, event: Clutter.Event) => {
    if (!grab || event.get_button() !== PRIMARY_BUTTON) return Clutter.EVENT_PROPAGATE;

    grab.dismiss();
    grab = null;
    handlers.onEnd();
    return Clutter.EVENT_STOP;
  });

  actor.connect("destroy", () => grab?.dismiss());
};
