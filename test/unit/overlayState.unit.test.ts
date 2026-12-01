/**
 * O que aparece e o que recebe o ponteiro na tela de captura.
 */
import { describe, expect, test } from "bun:test";

import { resolveOverlayState } from "@domain/drawing/overlayState";
import { Tool } from "@domain/drawing/tool";

describe("resolveOverlayState", () => {
  test("na seleção de área o ponteiro fica com o Shell", () => {
    expect(resolveOverlayState({ tool: Tool.SELECT, isAvailable: true })).toEqual({
      isToolbarVisible: true,
      isDrawingVisible: true,
      isCapturingPointer: false,
    });
  });

  test("com ferramenta de desenho o ponteiro vem para o desenho", () => {
    expect(resolveOverlayState({ tool: Tool.PEN, isAvailable: true }).isCapturingPointer).toBe(
      true,
    );
  });

  test("fora dos modos de recorte some tudo", () => {
    expect(resolveOverlayState({ tool: Tool.PEN, isAvailable: false })).toEqual({
      isToolbarVisible: false,
      isDrawingVisible: false,
      isCapturingPointer: false,
    });
  });
});
