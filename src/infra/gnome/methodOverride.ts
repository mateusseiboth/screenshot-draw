import type { UndoStack } from "@domain/undo/undoStack";

type Restore = (target: object, name: string, previous: unknown) => void;

const RESTORERS: Record<"own" | "inherited", Restore> = {
  own: (target, name, previous) => Reflect.set(target, name, previous),
  inherited: (target, name) => Reflect.deleteProperty(target, name),
};

export const overrideMethod = <T extends object, K extends keyof T & string>(
  undo: UndoStack,
  target: T,
  name: K,
  replacement: T[K],
): void => {
  const previous = target[name];
  const restore = RESTORERS[Object.hasOwn(target, name) ? "own" : "inherited"];

  target[name] = replacement;
  undo.push(() => restore(target, name, previous));
};
