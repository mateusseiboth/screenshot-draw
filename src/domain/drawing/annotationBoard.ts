import type { Brush } from "@domain/drawing/brush";
import type { Point } from "@domain/drawing/point";
import { growShape, isVisibleShape, type Shape, startShape } from "@domain/drawing/shape";
import type { DrawingTool } from "@domain/drawing/tool";
import { type Listener, Listeners } from "@domain/observe/listeners";

export class AnnotationBoard {
  private shapes: readonly Shape[] = [];
  private history: (readonly Shape[])[] = [];
  private draft: Shape | null = null;
  private readonly listeners = new Listeners();

  get isEmpty(): boolean {
    return this.shapes.length === 0;
  }

  get canUndo(): boolean {
    return this.history.length > 0;
  }

  visibleShapes(): readonly Shape[] {
    if (!this.draft) return this.shapes;
    return [...this.shapes, this.draft];
  }

  subscribe(listener: Listener): () => void {
    return this.listeners.add(listener);
  }

  begin(tool: DrawingTool, brush: Brush, point: Point): void {
    this.draft = startShape(tool, brush, point);
    this.listeners.notify();
  }

  extend(point: Point): void {
    if (!this.draft) return;

    this.draft = growShape(this.draft, point);
    this.listeners.notify();
  }

  finish(): void {
    const draft = this.draft;
    if (!draft) return;

    this.draft = null;
    if (isVisibleShape(draft)) this.commit([...this.shapes, draft]);
    this.listeners.notify();
  }

  undo(): void {
    const previous = this.history.pop();
    if (!previous) return;

    this.shapes = previous;
    this.listeners.notify();
  }

  clear(): void {
    if (this.isEmpty) return;

    this.commit([]);
    this.listeners.notify();
  }

  reset(): void {
    this.shapes = [];
    this.history = [];
    this.draft = null;
    this.listeners.notify();
  }

  private commit(shapes: readonly Shape[]): void {
    this.history.push(this.shapes);
    this.shapes = shapes;
  }
}
