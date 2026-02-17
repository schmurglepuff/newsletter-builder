import { store } from '../state/store';
import { getBlockDef } from '../blocks/registry';
import { el } from '../utils/dom';
import type { Block } from '../types/blocks';

let currentRenderedId: string | null = null;

export function initProperties(container: HTMLElement) {
  store.subscribe((state) => {
    // Only re-render properties when the selected block changes,
    // not when the block's data changes (to preserve input focus)
    if (state.selectedId !== currentRenderedId) {
      renderProperties(container);
    }
  });
  renderProperties(container);
}

function renderProperties(container: HTMLElement) {
  container.innerHTML = '';

  const { blocks, selectedId } = store.getState();
  currentRenderedId = selectedId;

  if (!selectedId) {
    const empty = el('div', { className: 'properties-empty' }, [
      'Velg en blokk for å redigere egenskapene',
    ]);
    container.append(empty);
    return;
  }

  const block = blocks.find((b) => b.id === selectedId);
  if (!block) {
    // Check in columns
    const colBlock = findBlockInColumns(blocks, selectedId);
    if (colBlock) {
      renderBlockProps(container, colBlock.block, colBlock.parentId, colBlock.column);
      return;
    }
    container.append(el('div', { className: 'properties-empty' }, ['Blokk ikke funnet']));
    return;
  }

  renderBlockProps(container, block);
}

function renderBlockProps(
  container: HTMLElement,
  block: Block,
  parentId?: string,
  column?: 'left' | 'center' | 'right',
) {
  const def = getBlockDef(block.type);

  const header = el('div', { className: 'properties-header' });
  const title = el('span', {}, [def.label]);
  const actions = el('div', { className: 'properties-actions' });

  const dupBtn = el('button', { type: 'button' }, ['Dupliser']);
  dupBtn.addEventListener('click', () => store.duplicateBlock(block.id));

  const delBtn = el('button', { type: 'button', className: 'btn-danger' }, ['Slett']);
  delBtn.addEventListener('click', () => {
    if (parentId && column) {
      store.removeBlockFromColumn(parentId, column, block.id);
    } else {
      store.removeBlock(block.id);
    }
  });

  actions.append(dupBtn, delBtn);
  header.append(title, actions);
  container.append(header);

  const propsEl = def.renderProperties(block as never, (patch) => {
    if (parentId && column) {
      store.updateBlockInColumn(parentId, column, block.id, patch);
    } else {
      store.updateBlock(block.id, patch);
    }
  });
  container.append(propsEl);
}

function findBlockInColumns(
  blocks: Block[],
  id: string,
): { block: Block; parentId: string; column: 'left' | 'center' | 'right' } | null {
  for (const b of blocks) {
    if (b.type === 'columns') {
      const inLeft = b.left?.find((c) => c.id === id);
      if (inLeft) return { block: inLeft, parentId: b.id, column: 'left' };
      const inCenter = b.center?.find((c) => c.id === id);
      if (inCenter) return { block: inCenter, parentId: b.id, column: 'center' };
      const inRight = b.right?.find((c) => c.id === id);
      if (inRight) return { block: inRight, parentId: b.id, column: 'right' };
    }
  }
  return null;
}
