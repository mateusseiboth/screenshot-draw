/**
 * Cada atalho resolvido vira a ação certa na caixa de ferramentas ou no quadro.
 */
import { describe, expect, test } from "bun:test";

import { AnnotationBoard } from "@domain/drawing/annotationBoard";
import { Tool } from "@domain/drawing/tool";
import { Toolbox } from "@domain/drawing/toolbox";
import { ShortcutAction } from "@domain/keyboard/shortcuts";
import { dispatchShortcut } from "@service/shortcutDispatcher";

const setup = () => ({ toolbox: new Toolbox(), board: new AnnotationBoard() });

describe("dispatchShortcut", () => {
  test("troca a ferramenta", () => {
    const target = setup();

    dispatchShortcut({ action: ShortcutAction.TOOL, tool: Tool.ELLIPSE }, target);

    expect(target.toolbox.tool).toBe(Tool.ELLIPSE);
  });

  test("desfaz a última forma", () => {
    const target = setup();
    target.board.begin(Tool.LINE, target.toolbox.brush, { x: 0, y: 0 });
    target.board.extend({ x: 50, y: 0 });
    target.board.finish();

    dispatchShortcut({ action: ShortcutAction.UNDO }, target);

    expect(target.board.isEmpty).toBe(true);
  });

  test("liga o preenchimento", () => {
    const target = setup();

    dispatchShortcut({ action: ShortcutAction.TOGGLE_FILL }, target);

    expect(target.toolbox.brush.filled).toBe(true);
  });
});
