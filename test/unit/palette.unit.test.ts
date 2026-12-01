/**
 * Paleta de cores e espessuras oferecidas na barra.
 */
import { describe, expect, test } from "bun:test";

import { DEFAULT_SWATCH, PALETTE, parseHex, STROKE_SIZES } from "@domain/drawing/palette";

describe("paleta", () => {
  test("a cor padrão faz parte da paleta", () => {
    expect(PALETTE).toContain(DEFAULT_SWATCH);
  });

  test("os ids são únicos e servem de nome de classe", () => {
    const ids = PALETTE.map((swatch) => swatch.id);

    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.filter((id) => !/^[a-z]+$/.test(id))).toEqual([]);
  });

  test("tem espessuras em ordem crescente", () => {
    const sizes = STROKE_SIZES.map((option) => option.size);

    expect(sizes).toEqual([...sizes].sort((a, b) => a - b));
    expect(sizes.length).toBeGreaterThanOrEqual(3);
  });
});

describe("parseHex", () => {
  test("converte para componentes de 0 a 1", () => {
    expect(parseHex("#ff8000")).toEqual({ red: 1, green: 128 / 255, blue: 0 });
  });

  test("toda cor da paleta é válida", () => {
    for (const swatch of PALETTE) {
      expect(() => parseHex(swatch.hex)).not.toThrow();
    }
  });

  test("recusa cor fora do formato #rrggbb", () => {
    expect(() => parseHex("red")).toThrow();
  });
});
