/**
 * Arraste da barra de desenho: segue o ponteiro a partir de onde estava e nunca sai do
 * monitor (senão some e não dá para pegar de volta).
 */
import { describe, expect, test } from "bun:test";

import { clampOffset, dragOffset } from "@domain/toolbar/toolbarDrag";

const HOME = { x: 400, y: 16, width: 480, height: 44 };
const BOUNDS = { width: 1280, height: 800 };

describe("dragOffset", () => {
  test("anda o mesmo tanto que o ponteiro, somado ao deslocamento de antes", () => {
    expect(
      dragOffset({
        startOffset: { x: 10, y: 20 },
        pointerStart: { x: 500, y: 30 },
        pointer: { x: 450, y: 330 },
        home: HOME,
        bounds: BOUNDS,
      }),
    ).toEqual({ x: -40, y: 320 });
  });

  test("não passa da borda", () => {
    expect(
      dragOffset({
        startOffset: { x: 0, y: 0 },
        pointerStart: { x: 500, y: 30 },
        pointer: { x: 5000, y: 5000 },
        home: HOME,
        bounds: BOUNDS,
      }),
    ).toEqual({ x: 400, y: 740 });
  });
});

describe("clampOffset", () => {
  test("puxa de volta o que ficou para fora pela esquerda e por cima", () => {
    expect(clampOffset({ x: -900, y: -100 }, HOME, BOUNDS)).toEqual({ x: -400, y: -16 });
  });

  test("deixa como está o que cabe", () => {
    expect(clampOffset({ x: 100, y: 200 }, HOME, BOUNDS)).toEqual({ x: 100, y: 200 });
  });

  test("barra maior que o monitor fica alinhada à esquerda e ao topo", () => {
    expect(clampOffset({ x: 50, y: 50 }, { ...HOME, width: 2000 }, BOUNDS).x).toBe(-400);
  });

  test("antes de o monitor ter tamanho, não desloca (nada de NaN)", () => {
    expect(
      clampOffset({ x: 30, y: 40 }, { x: Number.NaN, y: 0, width: 0, height: 0 }, BOUNDS),
    ).toEqual({ x: 0, y: 40 });
    expect(clampOffset({ x: 30, y: 40 }, HOME, { width: Number.NaN, height: Number.NaN })).toEqual({
      x: 0,
      y: 0,
    });
  });
});
