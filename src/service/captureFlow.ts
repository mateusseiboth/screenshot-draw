export interface CaptureRoutes {
  stock(): Promise<void>;
  annotated(): Promise<void>;
  onAnnotatedError(error: unknown): void;
}

export interface CaptureDecision {
  readonly hasAnnotations: boolean;
  readonly isAvailable: boolean;
}

const captureAnnotatedOrStock = async (routes: CaptureRoutes): Promise<void> => {
  try {
    await routes.annotated();
  } catch (error) {
    routes.onAnnotatedError(error);
    await routes.stock();
  }
};

export const runCapture = (
  { hasAnnotations, isAvailable }: CaptureDecision,
  routes: CaptureRoutes,
): Promise<void> =>
  hasAnnotations && isAvailable ? captureAnnotatedOrStock(routes) : routes.stock();
