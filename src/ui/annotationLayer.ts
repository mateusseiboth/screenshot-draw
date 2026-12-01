import Clutter from "gi://Clutter";
import St from "gi://St";

import type { AnnotationBoard } from "@domain/drawing/annotationBoard";
import { renderShapes } from "@domain/render/renderShape";
import { CairoCanvas } from "@infra/gnome/cairoCanvas";

export const bindToStage = (actor: Clutter.Actor): void =>
  actor.add_constraint(
    new Clutter.BindConstraint({ source: global.stage, coordinate: Clutter.BindCoordinate.ALL }),
  );

export const createAnnotationLayer = (board: AnnotationBoard): St.DrawingArea => {
  const layer = new St.DrawingArea({ reactive: false });
  bindToStage(layer);
  layer.connect("repaint", () => {
    const context = layer.get_context();
    renderShapes(new CairoCanvas(context), board.visibleShapes());
    context.$dispose();
  });
  return layer;
};
