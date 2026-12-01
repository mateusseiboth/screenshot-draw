/**
 * Tradução de cada forma em operações de desenho. O mesmo plano pinta a tela e a imagem
 * salva, por isso é testado contra uma tela de mentira que só anota as chamadas.
 */
import { describe, expect, test } from "bun:test";

import type { Brush } from "@domain/drawing/brush";
import { type Shape, growShape, startShape } from "@domain/drawing/shape";
import { type DrawingTool, Tool } from "@domain/drawing/tool";
import type { Canvas, Rgba } from "@domain/render/canvas";
import { renderShapes } from "@domain/render/renderShape";

class RecordingCanvas implements Canvas {
  readonly calls: string[] = [];
  readonly sources: Rgba[] = [];
  readonly widths: number[] = [];

  setSource(color: Rgba): void {
    this.sources.push(color);
    this.calls.push("source");
  }
  setLineWidth(width: number): void {
    this.widths.push(width);
    this.calls.push("width");
  }
  moveTo(): void {
    this.calls.push("move");
  }
  lineTo(): void {
    this.calls.push("line");
  }
  closePath(): void {
    this.calls.push("close");
  }
  ellipse(): void {
    this.calls.push("ellipse");
  }
  stroke(): void {
    this.calls.push("stroke");
  }
  fill(): void {
    this.calls.push("fill");
  }
}

const BRUSH: Brush = { color: "#ff0000", size: 4, filled: false };

const dragged = (tool: DrawingTool, brush: Brush = BRUSH): Shape =>
  growShape(startShape(tool, brush, { x: 0, y: 0 }), { x: 60, y: 40 });

const paint = (shape: Shape): RecordingCanvas => {
  const canvas = new RecordingCanvas();
  renderShapes(canvas, [shape]);
  return canvas;
};

describe("renderShapes", () => {
  test("caneta: caminho aberto, cor cheia, espessura do pincel", () => {
    const canvas = paint(dragged(Tool.PEN));

    expect(canvas.calls).toEqual(["source", "width", "move", "line", "stroke"]);
    expect(canvas.sources[0]).toEqual({ red: 1, green: 0, blue: 0, alpha: 1 });
    expect(canvas.widths[0]).toBe(4);
  });

  test("marca-texto: translúcido e mais largo que a caneta", () => {
    const canvas = paint(dragged(Tool.HIGHLIGHTER));

    expect(canvas.sources[0]?.alpha).toBeLessThan(0.5);
    expect(canvas.widths[0]).toBeGreaterThan(4);
  });

  test("ponto da caneta vira um traço de comprimento zero", () => {
    const canvas = paint(startShape(Tool.PEN, BRUSH, { x: 5, y: 5 }));

    expect(canvas.calls).toEqual(["source", "width", "move", "line", "stroke"]);
  });

  test("seta: haste com traço e ponta preenchida", () => {
    const canvas = paint(dragged(Tool.ARROW));

    expect(canvas.calls).toEqual([
      "source",
      "width",
      "move",
      "line",
      "stroke",
      "move",
      "line",
      "line",
      "close",
      "fill",
    ]);
  });

  test.each([
    [Tool.RECTANGLE, ["move", "line", "line", "line", "close"]],
    [Tool.TRIANGLE, ["move", "line", "line", "close"]],
    [Tool.ELLIPSE, ["ellipse"]],
  ] as const)("%p só com contorno", (tool, path) => {
    expect(paint(dragged(tool)).calls).toEqual(["source", "width", ...path, "stroke"]);
  });

  test.each([Tool.RECTANGLE, Tool.TRIANGLE, Tool.ELLIPSE])("%p preenchido", (tool) => {
    const calls = paint(dragged(tool, { ...BRUSH, filled: true })).calls;

    expect(calls.at(-1)).toBe("fill");
    expect(calls).not.toContain("stroke");
  });

  test("linha ignora o preenchimento", () => {
    expect(paint(dragged(Tool.LINE, { ...BRUSH, filled: true })).calls.at(-1)).toBe("stroke");
  });

  test("pinta na ordem em que as formas foram feitas", () => {
    const canvas = new RecordingCanvas();

    renderShapes(canvas, [
      dragged(Tool.LINE, { ...BRUSH, color: "#000000" }),
      dragged(Tool.LINE, { ...BRUSH, color: "#ffffff" }),
    ]);

    expect(canvas.sources.map((source) => source.red)).toEqual([0, 1]);
  });
});
