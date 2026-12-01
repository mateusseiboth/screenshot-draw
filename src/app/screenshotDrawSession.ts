import { ScreenshotDrawFeature } from "@feature/screenshotDrawFeature";
import { type FeaturePhase, FeatureSet } from "@service/featureSet";

const LOG_PREFIX = "[screenshot-draw]";

const logError = (error: unknown): void => console.error(`${LOG_PREFIX} capture:`, error);

const logFeatureError = (id: string, phase: FeaturePhase, error: unknown): void =>
  console.error(`${LOG_PREFIX} ${id} (${phase}):`, error);

export class ScreenshotDrawSession {
  private readonly features: FeatureSet;

  constructor(iconsDir: string) {
    this.features = new FeatureSet(
      [new ScreenshotDrawFeature(iconsDir, logError)],
      logFeatureError,
    );
  }

  start(): void {
    this.features.enableAll();
  }

  stop(): void {
    this.features.disableAll();
  }
}
