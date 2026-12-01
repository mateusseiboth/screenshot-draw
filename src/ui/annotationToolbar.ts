import Clutter from "gi://Clutter";
import type Gio from "gi://Gio";
import St from "gi://St";
import { Tooltip } from "resource:///org/gnome/shell/ui/screenshot.js";

import type { AnnotationBoard } from "@domain/drawing/annotationBoard";
import { PALETTE, STROKE_SIZES } from "@domain/drawing/palette";
import { DRAWING_TOOLS, Tool } from "@domain/drawing/tool";
import type { Toolbox } from "@domain/drawing/toolbox";
import { shortcutKeyOf } from "@domain/keyboard/shortcuts";
import { sizeClassOf, swatchClassOf } from "@style/stylesheet";
import { ACTION_ICONS, loadIcon, TOOL_ICONS } from "@ui/icons";
import { actionLabels, sizeLabels, swatchLabels, toolLabels } from "@ui/labels";
import { ToolbarMover } from "@ui/toolbarMover";

export interface ToolbarDeps {
  readonly toolbox: Toolbox;
  readonly board: AnnotationBoard;
  readonly iconsDir: string;
  readonly tooltipHost: St.Widget;
}

const TOOLBAR_TOOLS: readonly Tool[] = [Tool.SELECT, ...DRAWING_TOOLS];

const withShortcut = (label: string, tool: Tool): string =>
  `${label} (${shortcutKeyOf(tool).toUpperCase()})`;

export class AnnotationToolbar {
  readonly actor = new St.BoxLayout({
    style_class: "ssd-toolbar",
    x_align: Clutter.ActorAlign.CENTER,
    y_align: Clutter.ActorAlign.START,
    x_expand: true,
    y_expand: true,
    reactive: true,
  });

  private readonly mover = new ToolbarMover(this.actor);
  private readonly tooltips: St.Widget[] = [];
  private readonly toolButtons = new Map<Tool, St.Button>();
  private readonly swatchButtons = new Map<string, St.Button>();
  private readonly sizeButtons = new Map<number, St.Button>();
  private readonly fillButton: St.Button;
  private readonly undoButton: St.Button;
  private readonly clearButton: St.Button;

  constructor(private readonly deps: ToolbarDeps) {
    const actions = actionLabels();
    const handle = this.mover.createHandle(
      loadIcon(ACTION_ICONS.move, deps.iconsDir),
      actions.move,
    );

    this.addTooltip(handle, actions.move);
    this.actor.add_child(handle);
    this.actor.add_child(this.buildToolGroup());
    this.fillButton = this.iconButton(
      loadIcon(ACTION_ICONS.fill, deps.iconsDir),
      actions.fill,
      () => deps.toolbox.toggleFill(),
    );
    this.actor.add_child(this.fillButton);
    this.actor.add_child(this.separator());
    this.actor.add_child(this.buildSwatchGroup());
    this.actor.add_child(this.separator());
    this.actor.add_child(this.buildSizeGroup());
    this.actor.add_child(this.separator());
    this.undoButton = this.iconButton(
      loadIcon(ACTION_ICONS.undo, deps.iconsDir),
      actions.undo,
      () => deps.board.undo(),
    );
    this.clearButton = this.iconButton(
      loadIcon(ACTION_ICONS.clear, deps.iconsDir),
      actions.clear,
      () => deps.board.clear(),
    );
    this.actor.add_child(this.undoButton);
    this.actor.add_child(this.clearButton);
    this.sync();
  }

  sync(): void {
    const { toolbox, board } = this.deps;
    const brush = toolbox.brush;

    this.toolButtons.forEach((button, tool) => (button.checked = tool === toolbox.tool));
    this.swatchButtons.forEach((button, hex) => (button.checked = hex === brush.color));
    this.sizeButtons.forEach((button, size) => (button.checked = size === brush.size));
    this.fillButton.checked = brush.filled;
    this.undoButton.reactive = board.canUndo;
    this.clearButton.reactive = !board.isEmpty;
  }

  resetPosition(): void {
    this.mover.reset();
  }

  destroy(): void {
    this.tooltips.forEach((tooltip) => tooltip.destroy());
    this.actor.destroy();
  }

  private buildToolGroup(): St.BoxLayout {
    const labels = toolLabels();
    const group = new St.BoxLayout({ style_class: "ssd-group" });

    TOOLBAR_TOOLS.forEach((tool) => {
      const button = this.iconButton(
        loadIcon(TOOL_ICONS[tool], this.deps.iconsDir),
        withShortcut(labels[tool], tool),
        () => this.deps.toolbox.selectTool(tool),
      );
      this.toolButtons.set(tool, button);
      group.add_child(button);
    });
    return group;
  }

  private buildSwatchGroup(): St.BoxLayout {
    const labels = swatchLabels();
    const group = new St.BoxLayout({ style_class: "ssd-group" });

    PALETTE.forEach((swatch) => {
      const button = this.button(
        "ssd-swatch-button",
        new St.Widget({ style_class: `ssd-swatch ${swatchClassOf(swatch)}` }),
        labels[swatch.id] ?? swatch.hex,
        () => this.deps.toolbox.pickColor(swatch.hex),
      );
      this.swatchButtons.set(swatch.hex, button);
      group.add_child(button);
    });
    return group;
  }

  private buildSizeGroup(): St.BoxLayout {
    const labels = sizeLabels();
    const group = new St.BoxLayout({ style_class: "ssd-group" });

    STROKE_SIZES.forEach((option) => {
      const dot = new St.Widget({
        style_class: `ssd-size-dot ${sizeClassOf(option)}`,
        x_align: Clutter.ActorAlign.CENTER,
        y_align: Clutter.ActorAlign.CENTER,
      });
      const holder = new St.Bin({ child: dot, width: 16, height: 16 });
      const button = this.button("ssd-button", holder, labels[option.id] ?? option.id, () =>
        this.deps.toolbox.pickSize(option.size),
      );
      this.sizeButtons.set(option.size, button);
      group.add_child(button);
    });
    return group;
  }

  private iconButton(gicon: Gio.Icon, label: string, onClick: () => void): St.Button {
    return this.button(
      "ssd-button",
      new St.Icon({ gicon, style_class: "ssd-icon" }),
      label,
      onClick,
    );
  }

  private button(
    styleClass: string,
    child: Clutter.Actor,
    label: string,
    onClick: () => void,
  ): St.Button {
    const button = new St.Button({
      style_class: styleClass,
      child,
      can_focus: true,
      accessible_name: label,
    });
    button.connect("clicked", onClick);
    this.addTooltip(button, label);
    return button;
  }

  private addTooltip(widget: St.Widget, text: string): void {
    const tooltip = new Tooltip(widget, {
      text,
      style_class: "screenshot-ui-tooltip",
      visible: false,
    });
    this.deps.tooltipHost.add_child(tooltip);
    this.tooltips.push(tooltip);
  }

  private separator(): St.Widget {
    return new St.Widget({ style_class: "ssd-separator", y_expand: true });
  }
}
