import GLib from "gi://GLib";
import { Extension } from "resource:///org/gnome/shell/extensions/extension.js";

import { ScreenshotDrawSession } from "@app/screenshotDrawSession";

export default class ScreenshotDrawExtension extends Extension {
  private session: ScreenshotDrawSession | null = null;

  override enable(): void {
    this.session = new ScreenshotDrawSession(GLib.build_filenamev([this.path, "icons"]));
    this.session.start();
  }

  override disable(): void {
    this.session?.stop();
    this.session = null;
  }
}
