import type { UndoStack } from "@domain/undo/undoStack";

export interface SignalSource {
  connect(signal: string, handler: (...args: never[]) => unknown): number;
  disconnect(id: number): void;
}

export const connectWithUndo = (
  undo: UndoStack,
  target: object,
  signal: string,
  handler: (...args: never[]) => unknown,
): void => {
  const source = target as SignalSource;
  const id = source.connect(signal, handler);
  undo.push(() => source.disconnect(id));
};
