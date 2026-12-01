/**
 * CSS da barra de desenho: toda regra presa a uma classe da extensão, e uma regra de cor
 * para cada amostra da paleta (a cor vem da paleta, não é repetida à mão).
 */
import { describe, expect, test } from "bun:test";

import { PALETTE, STROKE_SIZES } from "@domain/drawing/palette";
import { buildStylesheet, sizeClassOf, swatchClassOf } from "@style/stylesheet";

const selectorsOf = (css: string): string[] =>
  [...css.matchAll(/^([^{\n]+)\{/gm)].flatMap((match) =>
    (match[1] ?? "").split(",").map((selector) => selector.trim()),
  );

describe("buildStylesheet", () => {
  test("todo seletor começa por uma classe da extensão", () => {
    const selectors = selectorsOf(buildStylesheet());

    expect(selectors.length).toBeGreaterThan(0);
    expect(selectors.filter((selector) => !selector.startsWith(".ssd-"))).toEqual([]);
  });

  test("cada cor da paleta tem a sua classe com a cor certa", () => {
    const css = buildStylesheet();

    for (const swatch of PALETTE) {
      const rule = css.match(new RegExp(`^\\.${swatchClassOf(swatch)} \\{([^}]*)\\}`, "m"));
      expect(rule?.[1]).toContain(`background-color: ${swatch.hex};`);
    }
  });

  test("cada espessura tem a sua classe", () => {
    const selectors = selectorsOf(buildStylesheet());

    for (const option of STROKE_SIZES) {
      expect(selectors).toContain(`.${sizeClassOf(option)}`);
    }
  });
});
