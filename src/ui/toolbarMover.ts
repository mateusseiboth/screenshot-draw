import Clutter from "gi://Clutter";
import type Gio from "gi://Gio";
import St from "gi://St";

import type { Rect } from "@domain/capture/exportFrame";
import type { Point } from "@domain/drawing/point";
import { dragOffset, NO_OFFSET, type Size } from "@domain/toolbar/toolbarDrag";
import { trackPrimaryDrag } from "@ui/primaryDrag";

const homeOf = (actor: Clutter.Actor): Rect => {
  const box = actor.get_allocation_box();
  return { x: box.x1, y: box.y1, width: box.get_width(), height: box.get_height() };
};

const boundsOf = (actor: Clutter.Actor): Size => {
  const [width, height] = actor.get_parent()?.get_size() ?? [0, 0];
  return { width, height };
};

export class ToolbarMover {
  private offset: Point = NO_OFFSET;
  private dragStart: { offset: Point; pointer: Point } | null = null;

  constructor(private readonly toolbar: Clutter.Actor) {}

  createHandle(gicon: Gio.Icon, label: string): St.Widget {
    const handle = new St.Bin({
      style_class: "ssd-grip",
      child: new St.Icon({ gicon, style_class: "ssd-icon" }),
      reactive: true,
      accessible_name: label,
    });

    handle.set_cursor_type(Clutter.CursorType.MOVE);
    trackPrimaryDrag(handle, {
      onBegin: (pointer) => (this.dragStart = { offset: this.offset, pointer }),
      onMove: (pointer) => this.moveTo(pointer),
      onEnd: () => (this.dragStart = null),
    });
    return handle;
  }

  reset(): void {
    this.apply(NO_OFFSET);
  }

  private moveTo(pointer: Point): void {
    if (!this.dragStart) return;

    this.apply(
      dragOffset({
        startOffset: this.dragStart.offset,
        pointerStart: this.dragStart.pointer,
        pointer,
        home: homeOf(this.toolbar),
        bounds: boundsOf(this.toolbar),
      }),
    );
  }

  private apply(offset: Point): void {
    this.offset = offset;
    this.toolbar.translation_x = offset.x;
    this.toolbar.translation_y = offset.y;
  }
}
