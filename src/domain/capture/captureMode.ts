export const CaptureMode = {
  SELECTION: "selection",
  SCREEN: "screen",
  WINDOW: "window",
} as const;
export type CaptureMode = (typeof CaptureMode)[keyof typeof CaptureMode];

const ANNOTATABLE_MODES: ReadonlySet<CaptureMode> = new Set([
  CaptureMode.SELECTION,
  CaptureMode.SCREEN,
]);

export interface CaptureContext {
  readonly mode: CaptureMode;
  readonly isScreencast: boolean;
}

export const isAnnotationAvailable = ({ mode, isScreencast }: CaptureContext): boolean =>
  !isScreencast && ANNOTATABLE_MODES.has(mode);
