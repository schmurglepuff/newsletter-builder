import type { Block } from '../types/blocks';
import { createHistory } from './history';
import { uid } from '../utils/uid';

export interface AppState {
  blocks: Block[];
  selectedId: string | null;
}

type Listener = (state: AppState) => void;

const history = createHistory();
const listeners = new Set<Listener>();

let state: AppState = {
  blocks: [],
  selectedId: null,
};

function notify() {
  for (const fn of listeners) fn(state);
}

function pushHistory() {
  history.push(state.blocks);
}

export const store = {
  getState: () => state,

  subscribe(fn: Listener) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },

  addBlock(block: Block, index?: number) {
    pushHistory();
    const blocks = [...state.blocks];
    if (index !== undefined) blocks.splice(index, 0, block);
    else blocks.push(block);
    state = { ...state, blocks, selectedId: block.id };
    notify();
  },

  removeBlock(id: string) {
    pushHistory();
    state = {
      ...state,
      blocks: state.blocks.filter((b) => b.id !== id),
      selectedId: state.selectedId === id ? null : state.selectedId,
    };
    notify();
  },

  moveBlock(fromIndex: number, toIndex: number) {
    if (fromIndex === toIndex) return;
    pushHistory();
    const blocks = [...state.blocks];
    const [moved] = blocks.splice(fromIndex, 1);
    blocks.splice(toIndex, 0, moved);
    state = { ...state, blocks };
    notify();
  },

  updateBlock(id: string, patch: Partial<Block>) {
    pushHistory();
    state = {
      ...state,
      blocks: state.blocks.map((b) =>
        b.id === id ? { ...b, ...patch } as Block : b,
      ),
    };
    notify();
  },

  selectBlock(id: string | null) {
    state = { ...state, selectedId: id };
    notify();
  },

  duplicateBlock(id: string) {
    const block = state.blocks.find((b) => b.id === id);
    if (!block) return;
    pushHistory();
    const clone = { ...structuredClone(block), id: uid() };
    const idx = state.blocks.findIndex((b) => b.id === id);
    const blocks = [...state.blocks];
    blocks.splice(idx + 1, 0, clone);
    state = { ...state, blocks, selectedId: clone.id };
    notify();
  },

  undo() {
    const prev = history.undo(state.blocks);
    if (!prev) return;
    state = { ...state, blocks: prev, selectedId: null };
    notify();
  },

  redo() {
    const next = history.redo(state.blocks);
    if (!next) return;
    state = { ...state, blocks: next, selectedId: null };
    notify();
  },

  // Column helpers
  addBlockToColumn(parentId: string, column: 'left' | 'center' | 'right', block: Block, index?: number) {
    pushHistory();
    state = {
      ...state,
      blocks: state.blocks.map((b) => {
        if (b.id !== parentId || b.type !== 'columns') return b;
        const col = [...b[column]];
        if (index !== undefined) col.splice(index, 0, block);
        else col.push(block);
        return { ...b, [column]: col };
      }),
    };
    notify();
  },

  removeBlockFromColumn(parentId: string, column: 'left' | 'center' | 'right', blockId: string) {
    pushHistory();
    state = {
      ...state,
      blocks: state.blocks.map((b) => {
        if (b.id !== parentId || b.type !== 'columns') return b;
        return { ...b, [column]: b[column].filter((c) => c.id !== blockId) };
      }),
      selectedId: state.selectedId === blockId ? null : state.selectedId,
    };
    notify();
  },

  moveBlockInColumn(parentId: string, column: 'left' | 'center' | 'right', fromIndex: number, toIndex: number) {
    if (fromIndex === toIndex) return;
    pushHistory();
    state = {
      ...state,
      blocks: state.blocks.map((b) => {
        if (b.id !== parentId || b.type !== 'columns') return b;
        const col = [...b[column]];
        const [moved] = col.splice(fromIndex, 1);
        col.splice(toIndex, 0, moved);
        return { ...b, [column]: col };
      }),
    };
    notify();
  },

  updateBlockInColumn(parentId: string, column: 'left' | 'center' | 'right', blockId: string, patch: Partial<Block>) {
    pushHistory();
    state = {
      ...state,
      blocks: state.blocks.map((b) => {
        if (b.id !== parentId || b.type !== 'columns') return b;
        return {
          ...b,
          [column]: b[column].map((c) =>
            c.id === blockId ? { ...c, ...patch } as Block : c,
          ),
        };
      }),
    };
    notify();
  },

  loadBlocks(blocks: Block[]) {
    pushHistory();
    state = { blocks: migrateBlocks(blocks), selectedId: null };
    notify();
  },
};

// Auto-save to localStorage on every change
const STORAGE_KEY = 'newsletter-builder-autosave';

store.subscribe((s) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s.blocks));
  } catch { /* ignore quota errors */ }
});

// Normalize blocks to ensure all fields exist (handles data from older versions)
function migrateBlocks(blocks: Block[]): Block[] {
  return blocks.map((b) => {
    if (b.type === 'columns') {
      return {
        ...b,
        center: Array.isArray(b.center) ? migrateBlocks(b.center) : [],
        left: Array.isArray(b.left) ? migrateBlocks(b.left) : [],
        right: Array.isArray(b.right) ? migrateBlocks(b.right) : [],
      };
    }
    if (b.type === 'image') {
      return {
        ...b,
        cropHeight: b.cropHeight ?? 0,
        objectPositionX: b.objectPositionX ?? 50,
        objectPositionY: b.objectPositionY ?? 50,
      };
    }
    return b;
  });
}

// Auto-load on startup
try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    const blocks = JSON.parse(saved) as Block[];
    if (Array.isArray(blocks) && blocks.length > 0) {
      state = { blocks: migrateBlocks(blocks), selectedId: null };
    }
  }
} catch { /* ignore parse errors */ }
