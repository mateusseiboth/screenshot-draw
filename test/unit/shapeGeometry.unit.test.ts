/**
 * Geometria das formas prontas: ponta da seta, vértices do triângulo, caixa da elipse.
 */
import { describe, expect, test } from "bun:test";

import {
  arrowGeometry,
  ellipseOf,
  rectangleCorners,
  triangleOf,
} from "@domain/geometry/shapeGeometry";

describe("arrowGeometry", () => {
  test("a ponta fica no destino e a haste para na base da ponta", () => {
    const arrow = arrowGeometry({ x: 0, y: 0 }, { x: 100, y: 0 }, 5);

    expect(arrow.shaftEnd).toEqual({ x: 80, y: 0 });
    expect(arrow.head).toEqual([
      { x: 100, y: 0 },
      { x: 80, y: 12 },
      { x: 80, y: -12 },
    ]);
  });

  test("traço fino ainda tem ponta legível", () => {
    const arrow = arrowGeometry({ x: 0, y: 0 }, { x: 0, y: 100 }, 1);

    expect(arrow.shaftEnd.y).toBeLessThanOrEqual(86);
  });

  test("seta curta não deixa a ponta passar do início", () => {
    const arrow = arrowGeometry({ x: 0, y: 0 }, { x: 10, y: 0 }, 10);

    expect(arrow.shaftEnd).toEqual({ x: 0, y: 0 });
  });
});

describe("rectangleCorners", () => {
  test("parte do ponto inicial e fecha no oposto", () => {
    expect(rectangleCorners({ x: 10, y: 10 }, { x: 50, y: 30 })).toEqual([
      { x: 10, y: 10 },
      { x: 50, y: 10 },
      { x: 50, y: 30 },
      { x: 10, y: 30 },
    ]);
  });
});

describe("triangleOf", () => {
  test("arrastando para baixo, o vértice fica em cima", () => {
    expect(triangleOf({ x: 0, y: 0 }, { x: 40, y: 30 })).toEqual([
      { x: 20, y: 0 },
      { x: 40, y: 30 },
      { x: 0, y: 30 },
    ]);
  });

  test("arrastando para cima, o vértice fica embaixo", () => {
    expect(triangleOf({ x: 0, y: 30 }, { x: 40, y: 0 })[0]).toEqual({ x: 20, y: 30 });
  });
});

describe("ellipseOf", () => {
  test("ocupa a caixa entre os dois pontos em qualquer direção", () => {
    expect(ellipseOf({ x: 50, y: 40 }, { x: 10, y: 0 })).toEqual({
      center: { x: 30, y: 20 },
      radiusX: 20,
      radiusY: 20,
    });
  });
});
