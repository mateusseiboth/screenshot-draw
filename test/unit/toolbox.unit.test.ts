/**
 * Caixa de ferramentas: ferramenta, cor, espessura e preenchimento escolhidos na barra.
 */
import { describe, expect, mock, test } from "bun:test";

import { DEFAULT_SWATCH, StrokeSize } from "@domain/drawing/palette";
import { Tool } from "@domain/drawing/tool";
import { Toolbox } from "@domain/drawing/toolbox";

describe("Toolbox", () => {
  test("abre na seleção de área, com a cor e a espessura padrão, sem preenchimento", () => {
    const toolbox = new Toolbox();

    expect(toolbox.tool).toBe(Tool.SELECT);
    expect(toolbox.brush).toEqual({
      color: DEFAULT_SWATCH.hex,
      size: StrokeSize.MEDIUM,
      filled: false,
    });
  });

  test("troca ferramenta, cor, espessura e preenchimento", () => {
    const toolbox = new Toolbox();

    toolbox.selectTool(Tool.ARROW);
    toolbox.pickColor("#33d17a");
    toolbox.pickSize(StrokeSize.THICK);
    toolbox.toggleFill();

    expect(toolbox.tool).toBe(Tool.ARROW);
    expect(toolbox.brush).toEqual({ color: "#33d17a", size: StrokeSize.THICK, filled: true });
  });

  test("resetTool volta para a seleção e mantém cor e espessura", () => {
    const toolbox = new Toolbox();
    toolbox.selectTool(Tool.PEN);
    toolbox.pickColor("#000000");

    toolbox.resetTool();

    expect(toolbox.tool).toBe(Tool.SELECT);
    expect(toolbox.brush.color).toBe("#000000");
  });

  test("avisa a cada mudança", () => {
    const toolbox = new Toolbox();
    const listener = mock(() => {});
    toolbox.subscribe(listener);

    toolbox.selectTool(Tool.PEN);
    toolbox.pickColor("#000000");
    toolbox.pickSize(StrokeSize.THIN);
    toolbox.toggleFill();

    expect(listener).toHaveBeenCalledTimes(4);
  });

  test("o pincel devolvido é uma cópia", () => {
    const toolbox = new Toolbox();
    const brush = toolbox.brush;

    toolbox.pickColor("#000000");

    expect(brush.color).toBe(DEFAULT_SWATCH.hex);
  });
});
