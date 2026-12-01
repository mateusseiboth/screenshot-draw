import { gettext as _ } from "resource:///org/gnome/shell/extensions/extension.js";

import { Tool } from "@domain/drawing/tool";

export const toolLabels = (): Record<Tool, string> => ({
  [Tool.SELECT]: _("Select Area"),
  [Tool.PEN]: _("Pen"),
  [Tool.HIGHLIGHTER]: _("Highlighter"),
  [Tool.LINE]: _("Line"),
  [Tool.ARROW]: _("Arrow"),
  [Tool.RECTANGLE]: _("Rectangle"),
  [Tool.ELLIPSE]: _("Ellipse"),
  [Tool.TRIANGLE]: _("Triangle"),
});

export const swatchLabels = (): Record<string, string> => ({
  red: _("Red"),
  orange: _("Orange"),
  yellow: _("Yellow"),
  green: _("Green"),
  blue: _("Blue"),
  purple: _("Purple"),
  white: _("White"),
  black: _("Black"),
});

export const sizeLabels = (): Record<string, string> => ({
  thin: _("Thin"),
  medium: _("Medium"),
  thick: _("Thick"),
});

export const actionLabels = () => ({
  move: _("Move Toolbar"),
  fill: _("Fill Shapes"),
  undo: _("Undo"),
  clear: _("Clear Drawing"),
});
