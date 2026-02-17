import Sortable from 'sortablejs';
import { store } from '../state/store';
import { getBlockDef } from '../blocks/registry';
import { el } from '../utils/dom';
import type { Block, BlockType } from '../types/blocks';

let canvasEl: HTMLElement;
let sortableInstance: Sortable | null = null;
const columnSortables: Sortable[] = [];

// Guard: prevent re-render while we're inside a SortableJS callback
let rendering = false;

export function initCanvas(container: HTMLElement) {
  canvasEl = el('div', { className: 'canvas' });
  container.append(canvasEl);

  store.subscribe(() => {
    if (!rendering) renderCanvas();
  });
  renderCanvas();
}

function renderCanvas() {
  rendering = true;
  const { blocks, selectedId } = store.getState();

  // Destroy old sortables before clearing DOM
  destroySortables();
  canvasEl.innerHTML = '';

  if (blocks.length === 0) {
    const empty = el('div', { className: 'canvas-empty' }, [
      'Dra blokker fra sidepanelet hit for å begynne',
    ]);
    canvasEl.append(empty);
    setupMainSortable();
    rendering = false;
    return;
  }

  for (const block of blocks) {
    const def = getBlockDef(block.type);
    const content = def.renderCanvas(block as never);

    const wrapper = el('div', { className: 'canvas-block' });
    wrapper.dataset.blockId = block.id;

    if (block.id === selectedId) {
      wrapper.classList.add('selected');
    }

    // Type label
    const typeLabel = el('span', { className: 'block-type-label' }, [def.label]);
    wrapper.append(typeLabel);

    // Overlay with actions
    const overlay = el('div', { className: 'block-overlay' });
    const dupBtn = el('button', { type: 'button', title: 'Dupliser' }, ['⧉']);
    dupBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      store.duplicateBlock(block.id);
    });
    const delBtn = el('button', { type: 'button', title: 'Slett' }, ['✕']);
    delBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      store.removeBlock(block.id);
    });
    overlay.append(dupBtn, delBtn);
    wrapper.append(overlay);

    wrapper.append(content);

    wrapper.addEventListener('click', (e) => {
      e.stopPropagation();
      store.selectBlock(block.id);
    });

    canvasEl.append(wrapper);
  }

  // Setup sortables: columns FIRST, then main canvas
  setupColumnSortables();
  setupMainSortable();
  rendering = false;
}

function destroySortables() {
  if (sortableInstance) {
    sortableInstance.destroy();
    sortableInstance = null;
  }
  for (const s of columnSortables) {
    s.destroy();
  }
  columnSortables.length = 0;
}

function setupMainSortable() {
  sortableInstance = Sortable.create(canvasEl, {
    group: { name: 'blocks', pull: false, put: true },
    animation: 150,
    ghostClass: 'sortable-ghost',
    chosenClass: 'sortable-chosen',
    filter: '.canvas-empty',
    // Prevent main canvas from accepting drops inside column zones
    onMove(evt) {
      const target = evt.to;
      if (target.classList.contains('column-drop')) {
        return false; // Let the column Sortable handle it
      }
      return true;
    },
    onAdd(evt) {
      const item = evt.item;
      const blockType = item.dataset.blockType as BlockType | undefined;
      if (blockType) {
        item.remove();
        const def = getBlockDef(blockType);
        const newBlock = def.defaultData();
        // Defer state update so SortableJS finishes first
        setTimeout(() => store.addBlock(newBlock as Block, evt.newIndex), 0);
      }
    },
    onEnd(evt) {
      if (evt.from === evt.to && evt.oldIndex !== undefined && evt.newIndex !== undefined && evt.oldIndex !== evt.newIndex) {
        // Defer state update so SortableJS finishes first
        const from = evt.oldIndex;
        const to = evt.newIndex;
        setTimeout(() => store.moveBlock(from, to), 0);
      }
    },
  });
}

function setupColumnSortables() {
  const drops = canvasEl.querySelectorAll<HTMLElement>('.column-drop');
  for (const colEl of drops) {
    const parentId = colEl.dataset.parentId;
    const column = colEl.dataset.column as 'left' | 'center' | 'right';
    if (!parentId || !column) continue;

    const s = Sortable.create(colEl, {
      group: { name: 'blocks', pull: false, put: true },
      animation: 150,
      filter: '.column-hint',
      onAdd(evt) {
        const item = evt.item;
        const blockType = item.dataset.blockType as BlockType | undefined;
        if (blockType && blockType !== 'columns') {
          item.remove();
          const def = getBlockDef(blockType);
          const newBlock = def.defaultData();
          // Defer state update so SortableJS finishes first
          setTimeout(() => store.addBlockToColumn(parentId, column, newBlock as Block, evt.newIndex), 0);
        } else {
          item.remove();
        }
      },
      onEnd(evt) {
        if (evt.from === evt.to && evt.oldIndex !== undefined && evt.newIndex !== undefined && evt.oldIndex !== evt.newIndex) {
          const from = evt.oldIndex;
          const to = evt.newIndex;
          setTimeout(() => store.moveBlockInColumn(parentId, column, from, to), 0);
        }
      },
    });
    columnSortables.push(s);
  }
}

// Deselect when clicking on canvas background
document.addEventListener('click', (e) => {
  const target = e.target as HTMLElement;
  if (!target.closest('.canvas-block') && !target.closest('.properties') && !target.closest('.sidebar')) {
    store.selectBlock(null);
  }
});
