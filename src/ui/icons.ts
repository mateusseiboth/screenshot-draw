import Gio from "gi://Gio";
import GLib from "gi://GLib";

import { Tool } from "@domain/drawing/tool";

export const IconSourceKind = {
  THEME: "theme",
  BUNDLED: "bundled",
} as const;
export type IconSourceKind = (typeof IconSourceKind)[keyof typeof IconSourceKind];

export interface IconSource {
  readonly kind: IconSourceKind;
  readonly name: string;
}

const theme = (name: string): IconSource => ({ kind: IconSourceKind.THEME, name });
const bundled = (name: string): IconSource => ({ kind: IconSourceKind.BUNDLED, name });

export const TOOL_ICONS: Record<Tool, IconSource> = {
  [Tool.SELECT]: theme("screenshot-ui-area-symbolic"),
  [Tool.PEN]: theme("document-edit-symbolic"),
  [Tool.HIGHLIGHTER]: bundled("ssd-highlighter-symbolic"),
  [Tool.LINE]: bundled("ssd-line-symbolic"),
  [Tool.ARROW]: bundled("ssd-arrow-symbolic"),
  [Tool.RECTANGLE]: bundled("ssd-rectangle-symbolic"),
  [Tool.ELLIPSE]: bundled("ssd-ellipse-symbolic"),
  [Tool.TRIANGLE]: bundled("ssd-triangle-symbolic"),
};

export const ACTION_ICONS = {
  move: theme("list-drag-handle-symbolic"),
  fill: bundled("ssd-fill-symbolic"),
  undo: theme("edit-undo-symbolic"),
  clear: theme("edit-clear-all-symbolic"),
} as const;

const ICON_LOADERS: Record<IconSourceKind, (name: string, iconsDir: string) => Gio.Icon> = {
  [IconSourceKind.THEME]: (name) => Gio.ThemedIcon.new(name),
  [IconSourceKind.BUNDLED]: (name, iconsDir) =>
    Gio.FileIcon.new(Gio.File.new_for_path(GLib.build_filenamev([iconsDir, `${name}.svg`]))),
};

export const loadIcon = (source: IconSource, iconsDir: string): Gio.Icon =>
  ICON_LOADERS[source.kind](source.name, iconsDir);
