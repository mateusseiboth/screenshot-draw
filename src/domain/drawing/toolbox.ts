import type { Brush } from "@domain/drawing/brush";
import { DEFAULT_SWATCH, StrokeSize } from "@domain/drawing/palette";
import { Tool } from "@domain/drawing/tool";
import { type Listener, Listeners } from "@domain/observe/listeners";

export class Toolbox {
  private currentTool: Tool = Tool.SELECT;
  private currentBrush: Brush = {
    color: DEFAULT_SWATCH.hex,
    size: StrokeSize.MEDIUM,
    filled: false,
  };
  private readonly listeners = new Listeners();

  get tool(): Tool {
    return this.currentTool;
  }

  get brush(): Brush {
    return { ...this.currentBrush };
  }

  subscribe(listener: Listener): () => void {
    return this.listeners.add(listener);
  }

  selectTool(tool: Tool): void {
    this.currentTool = tool;
    this.listeners.notify();
  }

  resetTool(): void {
    this.selectTool(Tool.SELECT);
  }

  pickColor(color: string): void {
    this.updateBrush({ color });
  }

  pickSize(size: number): void {
    this.updateBrush({ size });
  }

  toggleFill(): void {
    this.updateBrush({ filled: !this.currentBrush.filled });
  }

  private updateBrush(change: Partial<Brush>): void {
    this.currentBrush = { ...this.currentBrush, ...change };
    this.listeners.notify();
  }
}
