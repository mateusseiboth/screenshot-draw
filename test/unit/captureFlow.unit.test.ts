/**
 * Quando a captura leva o desenho: só com algo desenhado e num modo que recorta a tela.
 * No modo janela e no de gravação, o Shell segue o caminho original.
 */
import { describe, expect, mock, test } from "bun:test";

import { CaptureMode, isAnnotationAvailable } from "@domain/capture/captureMode";
import { runCapture } from "@service/captureFlow";

const routes = () => ({
  stock: mock(async () => {}),
  annotated: mock(async () => {}),
  onAnnotatedError: mock((_error: unknown) => {}),
});

describe("isAnnotationAvailable", () => {
  test.each([
    [CaptureMode.SELECTION, false, true],
    [CaptureMode.SCREEN, false, true],
    [CaptureMode.WINDOW, false, false],
    [CaptureMode.SELECTION, true, false],
  ] as const)("modo %p, gravando %p: %p", (mode, isScreencast, expected) => {
    expect(isAnnotationAvailable({ mode, isScreencast })).toBe(expected);
  });
});

describe("runCapture", () => {
  test("com desenho e modo de recorte, captura com o desenho", async () => {
    const r = routes();

    await runCapture({ hasAnnotations: true, isAvailable: true }, r);

    expect(r.annotated).toHaveBeenCalledTimes(1);
    expect(r.stock).not.toHaveBeenCalled();
  });

  test.each([
    [false, true],
    [true, false],
  ])(
    "sem desenho (%p) ou fora do modo (%p), captura original",
    async (hasAnnotations, isAvailable) => {
      const r = routes();

      await runCapture({ hasAnnotations, isAvailable }, r);

      expect(r.stock).toHaveBeenCalledTimes(1);
      expect(r.annotated).not.toHaveBeenCalled();
    },
  );

  test("se a captura com desenho falha, avisa e salva o print original", async () => {
    const r = routes();
    const failure = new Error("sem textura");
    r.annotated.mockImplementation(async () => {
      throw failure;
    });

    await runCapture({ hasAnnotations: true, isAvailable: true }, r);

    expect(r.onAnnotatedError).toHaveBeenCalledWith(failure);
    expect(r.stock).toHaveBeenCalledTimes(1);
  });
});
