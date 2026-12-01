/**
 * Quadro de anotações: a forma em andamento, o que foi confirmado e o histórico do desfazer.
 * Sem GNOME: só o modelo.
 */
import { describe, expect, mock, test } from "bun:test";

import { AnnotationBoard } from "@domain/drawing/annotationBoard";
import type { Brush } from "@domain/drawing/brush";
import { Tool } from "@domain/drawing/tool";

const BRUSH: Brush = { color: "#e01b24", size: 5, filled: false };

const drawLine = (board: AnnotationBoard, toX: number): void => {
  board.begin(Tool.LINE, BRUSH, { x: 0, y: 0 });
  board.extend({ x: toX, y: 0 });
  board.finish();
};

describe("AnnotationBoard", () => {
  test("começa vazio", () => {
    const board = new AnnotationBoard();

    expect(board.isEmpty).toBe(true);
    expect(board.visibleShapes()).toEqual([]);
  });

  test("a forma em andamento aparece mas só conta depois de confirmada", () => {
    const board = new AnnotationBoard();

    board.begin(Tool.RECTANGLE, BRUSH, { x: 1, y: 1 });
    board.extend({ x: 40, y: 30 });

    expect(board.isEmpty).toBe(true);
    expect(board.visibleShapes()).toHaveLength(1);

    board.finish();

    expect(board.isEmpty).toBe(false);
    expect(board.visibleShapes()[0]?.points).toEqual([
      { x: 1, y: 1 },
      { x: 40, y: 30 },
    ]);
  });

  test("clique sem arrastar não deixa forma geométrica", () => {
    const board = new AnnotationBoard();

    board.begin(Tool.ARROW, BRUSH, { x: 10, y: 10 });
    board.finish();

    expect(board.isEmpty).toBe(true);
    expect(board.visibleShapes()).toEqual([]);
  });

  test("clique sem arrastar com a caneta deixa um ponto", () => {
    const board = new AnnotationBoard();

    board.begin(Tool.PEN, BRUSH, { x: 10, y: 10 });
    board.finish();

    expect(board.visibleShapes()).toHaveLength(1);
  });

  test("mover sem ter começado não faz nada", () => {
    const board = new AnnotationBoard();

    board.extend({ x: 5, y: 5 });
    board.finish();

    expect(board.visibleShapes()).toEqual([]);
  });

  test("desfazer tira a última forma", () => {
    const board = new AnnotationBoard();
    drawLine(board, 50);
    drawLine(board, 80);

    board.undo();

    expect(board.visibleShapes().map((shape) => shape.points[1]?.x)).toEqual([50]);
  });

  test("limpar também se desfaz", () => {
    const board = new AnnotationBoard();
    drawLine(board, 50);
    drawLine(board, 80);

    board.clear();
    expect(board.isEmpty).toBe(true);

    board.undo();
    expect(board.visibleShapes()).toHaveLength(2);
  });

  test("limpar o quadro vazio não entra no histórico", () => {
    const board = new AnnotationBoard();
    drawLine(board, 50);
    board.clear();
    board.clear();

    board.undo();

    expect(board.visibleShapes()).toHaveLength(1);
  });

  test("desfazer sem histórico não quebra", () => {
    const board = new AnnotationBoard();

    board.undo();

    expect(board.isEmpty).toBe(true);
  });

  test("reset apaga tudo, inclusive o histórico", () => {
    const board = new AnnotationBoard();
    drawLine(board, 50);

    board.reset();
    board.undo();

    expect(board.visibleShapes()).toEqual([]);
  });

  test("avisa quem observa a cada mudança e para de avisar ao cancelar", () => {
    const board = new AnnotationBoard();
    const listener = mock(() => {});
    const unsubscribe = board.subscribe(listener);

    drawLine(board, 50);
    expect(listener).toHaveBeenCalledTimes(3);

    unsubscribe();
    board.undo();
    expect(listener).toHaveBeenCalledTimes(3);
  });

  test("a forma guarda o pincel do momento em que começou", () => {
    const board = new AnnotationBoard();
    const brush = { ...BRUSH };

    board.begin(Tool.PEN, brush, { x: 0, y: 0 });
    brush.color = "#000000";
    board.finish();

    expect(board.visibleShapes()[0]?.brush.color).toBe("#e01b24");
  });

  test("canUndo acompanha o histórico", () => {
    const board = new AnnotationBoard();
    expect(board.canUndo).toBe(false);

    drawLine(board, 50);
    expect(board.canUndo).toBe(true);

    board.undo();
    expect(board.canUndo).toBe(false);
  });
});
