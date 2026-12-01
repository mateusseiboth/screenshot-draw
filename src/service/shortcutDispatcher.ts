import type { AnnotationBoard } from "@domain/drawing/annotationBoard";
import type { Toolbox } from "@domain/drawing/toolbox";
import { type Shortcut, ShortcutAction } from "@domain/keyboard/shortcuts";

export interface ShortcutTarget {
  readonly toolbox: Toolbox;
  readonly board: AnnotationBoard;
}

type ShortcutHandlers = {
  [Action in ShortcutAction]: (
    shortcut: Extract<Shortcut, { action: Action }>,
    target: ShortcutTarget,
  ) => void;
};

const HANDLERS: ShortcutHandlers = {
  [ShortcutAction.TOOL]: (shortcut, { toolbox }) => toolbox.selectTool(shortcut.tool),
  [ShortcutAction.UNDO]: (_shortcut, { board }) => board.undo(),
  [ShortcutAction.TOGGLE_FILL]: (_shortcut, { toolbox }) => toolbox.toggleFill(),
};

export const dispatchShortcut = (shortcut: Shortcut, target: ShortcutTarget): void =>
  (HANDLERS[shortcut.action] as (shortcut: Shortcut, target: ShortcutTarget) => void)(
    shortcut,
    target,
  );
