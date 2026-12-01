import Clutter from "gi://Clutter";
import St from "gi://St";

import { bindToStage } from "@ui/annotationLayer";
import { type DragHandlers, trackPrimaryDrag } from "@ui/primaryDrag";

export const createPointerCatcher = (handlers: DragHandlers): St.Widget => {
  const catcher = new St.Widget({ reactive: false, visible: false });

  bindToStage(catcher);
  catcher.set_cursor_type(Clutter.CursorType.CROSSHAIR);
  trackPrimaryDrag(catcher, handlers);
  return catcher;
};
