export const FeatureId = {
  SCREENSHOT_DRAW: "screenshot-draw",
} as const;
export type FeatureId = (typeof FeatureId)[keyof typeof FeatureId];
