import { Tool } from "@domain/drawing/tool";

export const ShortcutAction = {
  TOOL: "tool",
  UNDO: "undo",
  TOGGLE_FILL: "toggle-fill",
} as const;
export type ShortcutAction = (typeof ShortcutAction)[keyof typeof ShortcutAction];

export type Shortcut =
  | { readonly action: typeof ShortcutAction.TOOL; readonly tool: Tool }
  | { readonly action: typeof ShortcutAction.UNDO }
  | { readonly action: typeof ShortcutAction.TOGGLE_FILL };

export interface KeyPress {
  readonly key: string;
  readonly control: boolean;
}

export const TOOL_SHORTCUTS: Readonly<Record<string, Tool>> = {
  x: Tool.SELECT,
  d: Tool.PEN,
  h: Tool.HIGHLIGHTER,
  l: Tool.LINE,
  a: Tool.ARROW,
  r: Tool.RECTANGLE,
  e: Tool.ELLIPSE,
  t: Tool.TRIANGLE,
};

const PLAIN_SHORTCUTS: Readonly<Record<string, Shortcut>> = {
  ...Object.fromEntries(
    Object.entries(TOOL_SHORTCUTS).map(([key, tool]) => [
      key,
      { action: ShortcutAction.TOOL, tool },
    ]),
  ),
  f: { action: ShortcutAction.TOGGLE_FILL },
};

const CONTROL_SHORTCUTS: Readonly<Record<string, Shortcut>> = {
  z: { action: ShortcutAction.UNDO },
};

export const resolveShortcut = ({ key, control }: KeyPress): Shortcut | null =>
  (control ? CONTROL_SHORTCUTS : PLAIN_SHORTCUTS)[key.toLowerCase()] ?? null;

export const shortcutKeyOf = (tool: Tool): string =>
  Object.entries(TOOL_SHORTCUTS).find(([, candidate]) => candidate === tool)?.[0] ?? "";
