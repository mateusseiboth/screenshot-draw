/**
 * Atalhos de teclado do desenho. Não podem roubar as teclas que a tela de captura já usa
 * (s, c, w, v, p, Enter, espaço, Ctrl+C, setas).
 */
import { describe, expect, test } from "bun:test";

import { Tool } from "@domain/drawing/tool";
import { ShortcutAction, resolveShortcut, TOOL_SHORTCUTS } from "@domain/keyboard/shortcuts";

const SHELL_KEYS = ["s", "c", "w", "v", "p", " "];

describe("resolveShortcut", () => {
  test("Ctrl+Z desfaz", () => {
    expect(resolveShortcut({ key: "z", control: true })).toEqual({ action: ShortcutAction.UNDO });
  });

  test("letra escolhe a ferramenta", () => {
    expect(resolveShortcut({ key: "a", control: false })).toEqual({
      action: ShortcutAction.TOOL,
      tool: Tool.ARROW,
    });
  });

  test("maiúscula vale o mesmo que minúscula", () => {
    expect(resolveShortcut({ key: "R", control: false })).toEqual({
      action: ShortcutAction.TOOL,
      tool: Tool.RECTANGLE,
    });
  });

  test("f liga e desliga o preenchimento", () => {
    expect(resolveShortcut({ key: "f", control: false })).toEqual({
      action: ShortcutAction.TOGGLE_FILL,
    });
  });

  test("tecla sem atalho segue para o Shell", () => {
    expect(resolveShortcut({ key: "q", control: false })).toBeNull();
    expect(resolveShortcut({ key: "a", control: true })).toBeNull();
  });

  test("não rouba tecla da tela de captura", () => {
    expect(SHELL_KEYS.filter((key) => resolveShortcut({ key, control: false }))).toEqual([]);
  });

  test("toda ferramenta tem atalho", () => {
    expect(
      Object.values(Tool).filter((tool) => !Object.values(TOOL_SHORTCUTS).includes(tool)),
    ).toEqual([]);
  });
});
