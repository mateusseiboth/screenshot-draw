/**
 * Transformação das coordenadas da tela (lógicas) para os pixels da imagem recortada.
 */
import { describe, expect, test } from "bun:test";

import { exportTransform } from "@domain/capture/exportFrame";

describe("exportTransform", () => {
  test("desloca para a origem da região e escala para os pixels da imagem", () => {
    expect(exportTransform({ x: 100, y: 50, width: 200, height: 100 }, 400, 200)).toEqual({
      scaleX: 2,
      scaleY: 2,
      translateX: -100,
      translateY: -50,
    });
  });

  test("escala fracionária", () => {
    const transform = exportTransform({ x: 0, y: 0, width: 800, height: 600 }, 1000, 750);

    expect(transform.scaleX).toBe(1.25);
    expect(transform.scaleY).toBe(1.25);
  });
});
