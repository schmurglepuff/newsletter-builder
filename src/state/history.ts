import type { Block } from '../types/blocks';

const MAX_HISTORY = 50;

export interface HistoryManager {
  push(state: Block[]): void;
  undo(current: Block[]): Block[] | null;
  redo(current: Block[]): Block[] | null;
  canUndo(): boolean;
  canRedo(): boolean;
}

export function createHistory(): HistoryManager {
  const past: Block[][] = [];
  const future: Block[][] = [];

  return {
    push(state) {
      past.push(structuredClone(state));
      if (past.length > MAX_HISTORY) past.shift();
      future.length = 0;
    },
    undo(current) {
      const prev = past.pop();
      if (!prev) return null;
      future.push(structuredClone(current));
      return structuredClone(prev);
    },
    redo(current) {
      const next = future.pop();
      if (!next) return null;
      past.push(structuredClone(current));
      return structuredClone(next);
    },
    canUndo: () => past.length > 0,
    canRedo: () => future.length > 0,
  };
}
