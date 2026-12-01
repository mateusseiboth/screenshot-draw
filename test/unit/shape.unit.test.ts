/**
 * Como cada ferramenta cresce enquanto o ponteiro anda: traço livre acumula pontos,
 * forma geométrica fica com o ponto inicial e o atual.
 */
import { describe, expect, test } from "bun:test";

import type { Brush } from "@domain/drawing/brush";
import { growShape, isVisibleShape, startShape } from "@domain/drawing/shape";
import { DRAWING_TOOLS, Tool } from "@domain/drawing/tool";

const BRUSH: Brush = { color: "#3584e4", size: 5, filled: false };

describe("startShape / growShape", () => {
  test.each([Tool.PEN, Tool.HIGHLIGHTER])("%p acumula o caminho", (tool) => {
    const shape = growShape(growShape(startShape(tool, BRUSH, { x: 0, y: 0 }), { x: 5, y: 5 }), {
      x: 9,
      y: 2,
    });

    expect(shape.points).toEqual([
      { x: 0, y: 0 },
      { x: 5, y: 5 },
      { x: 9, y: 2 },
    ]);
  });

  test("traço livre ignora ponto repetido", () => {
    const shape = growShape(startShape(Tool.PEN, BRUSH, { x: 3, y: 3 }), { x: 3, y: 3 });

    expect(shape.points).toHaveLength(1);
  });

  test.each([Tool.LINE, Tool.ARROW, Tool.RECTANGLE, Tool.ELLIPSE, Tool.TRIANGLE])(
    "%p fica só com o início e o ponto atual",
    (tool) => {
      const shape = growShape(growShape(startShape(tool, BRUSH, { x: 0, y: 0 }), { x: 5, y: 5 }), {
        x: 30,
        y: 20,
      });

      expect(shape.points).toEqual([
        { x: 0, y: 0 },
        { x: 30, y: 20 },
      ]);
    },
  );

  test("todas as ferramentas de desenho têm comportamento definido", () => {
    for (const tool of DRAWING_TOOLS) {
      expect(() => startShape(tool, BRUSH, { x: 0, y: 0 })).not.toThrow();
    }
  });
});

describe("isVisibleShape", () => {
  test("forma geométrica precisa de arraste", () => {
    const tiny = growShape(startShape(Tool.RECTANGLE, BRUSH, { x: 0, y: 0 }), { x: 1, y: 1 });
    const real = growShape(startShape(Tool.RECTANGLE, BRUSH, { x: 0, y: 0 }), { x: 8, y: 0 });

    expect(isVisibleShape(tiny)).toBe(false);
    expect(isVisibleShape(real)).toBe(true);
  });

  test("traço livre de um ponto vira um ponto visível", () => {
    expect(isVisibleShape(startShape(Tool.PEN, BRUSH, { x: 0, y: 0 }))).toBe(true);
  });
});
