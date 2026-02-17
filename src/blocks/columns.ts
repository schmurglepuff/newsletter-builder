import type { ColumnsBlock, Block, ColumnLayout } from '../types/blocks';
import { registerBlock, getBlockDef } from './registry';
import { uid } from '../utils/uid';
import { el, labeledSelect } from '../utils/dom';
import { store } from '../state/store';

type ColName = 'left' | 'center' | 'right';

function layoutColumns(layout: ColumnLayout): { name: ColName; pct: number }[] {
  switch (layout) {
    case '50-50':     return [{ name: 'left', pct: 50 }, { name: 'right', pct: 50 }];
    case '60-40':     return [{ name: 'left', pct: 60 }, { name: 'right', pct: 40 }];
    case '40-60':     return [{ name: 'left', pct: 40 }, { name: 'right', pct: 60 }];
    case '33-33-33':  return [{ name: 'left', pct: 33 }, { name: 'center', pct: 34 }, { name: 'right', pct: 33 }];
    case '25-50-25':  return [{ name: 'left', pct: 25 }, { name: 'center', pct: 50 }, { name: 'right', pct: 25 }];
    case '50-25-25':  return [{ name: 'left', pct: 50 }, { name: 'center', pct: 25 }, { name: 'right', pct: 25 }];
    case '25-25-50':  return [{ name: 'left', pct: 25 }, { name: 'center', pct: 25 }, { name: 'right', pct: 50 }];
  }
}

function isThreeCol(layout: ColumnLayout): boolean {
  return layout.split('-').length === 3;
}

registerBlock<ColumnsBlock>({
  type: 'columns',
  label: 'Kolonner',
  icon: '▥',
  defaultData: () => ({
    id: uid(),
    type: 'columns',
    layout: '50-50',
    left: [],
    center: [],
    right: [],
  }),
  renderCanvas(block) {
    const cols = layoutColumns(block.layout);
    const wrap = el('div', { className: 'block-columns' });

    for (const col of cols) {
      const colEl = el('div', {
        className: 'column-drop',
        'data-column': col.name,
        'data-parent-id': block.id,
      });
      colEl.style.flex = `0 0 calc(${col.pct}% - 6px)`;

      const blocks = block[col.name];
      if (blocks.length === 0) {
        const hint = el('div', { className: 'column-hint' }, ['+ Dra blokker hit']);
        colEl.append(hint);
      } else {
        const selectedId = store.getState().selectedId;
        for (const b of blocks) {
          const def = getBlockDef(b.type);
          const content = def.renderCanvas(b as never);

          const wrapper = el('div', { className: 'column-block canvas-block' });
          wrapper.dataset.blockId = b.id;
          if (b.id === selectedId) wrapper.classList.add('selected');

          const overlay = el('div', { className: 'block-overlay' });
          const delBtn = el('button', { type: 'button', title: 'Slett' }, ['✕']);
          delBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            store.removeBlockFromColumn(block.id, col.name, b.id);
          });
          overlay.append(delBtn);
          wrapper.append(overlay);

          wrapper.append(content);
          wrapper.addEventListener('click', (e) => {
            e.stopPropagation();
            store.selectBlock(b.id);
          });

          colEl.append(wrapper);
        }
      }
      wrap.append(colEl);
    }

    return wrap;
  },
  renderProperties(block, onChange) {
    const wrap = el('div', { className: 'props-group' });
    wrap.append(
      labeledSelect('Layout', [
        { value: '50-50',    label: '2 kol: 50 / 50' },
        { value: '60-40',    label: '2 kol: 60 / 40' },
        { value: '40-60',    label: '2 kol: 40 / 60' },
        { value: '33-33-33', label: '3 kol: 33 / 33 / 33' },
        { value: '25-50-25', label: '3 kol: 25 / 50 / 25' },
        { value: '50-25-25', label: '3 kol: 50 / 25 / 25' },
        { value: '25-25-50', label: '3 kol: 25 / 25 / 50' },
      ], block.layout, (v) => onChange({ layout: v as ColumnLayout } as Partial<ColumnsBlock>)),
    );
    return wrap;
  },
  exportOutlook(block) {
    const cols = layoutColumns(block.layout);
    const totalWidth = 600;
    let html = '<!--[if mso]><table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><![endif]-->\n';

    for (const col of cols) {
      const w = Math.round(totalWidth * col.pct / 100);
      const content = block[col.name].map((b) => getBlockDef(b.type).exportOutlook(b as never)).join('');
      html += `<!--[if mso]><td width="${w}" valign="top"><![endif]-->\n`;
      html += `<div style="display:inline-block;width:${col.pct}%;vertical-align:top;">\n${content}\n</div>\n`;
      html += `<!--[if mso]></td><![endif]-->\n`;
    }

    html += '<!--[if mso]></tr></table><![endif]-->';
    return html;
  },
  exportTeams(block) {
    const cols = layoutColumns(block.layout);
    let html = '<table width="100%" style="border-collapse:collapse;"><tr>';
    for (const col of cols) {
      const content = block[col.name].map((b) => getBlockDef(b.type).exportTeams(b as never)).join('');
      html += `<td style="width:${col.pct}%;vertical-align:top;">${content}</td>`;
    }
    html += '</tr></table>';
    return html;
  },
});
