import type { SpacerBlock } from '../types/blocks';
import { registerBlock } from './registry';
import { uid } from '../utils/uid';
import { el, labeledRange } from '../utils/dom';

registerBlock<SpacerBlock>({
  type: 'spacer',
  label: 'Mellomrom',
  icon: '↕',
  defaultData: () => ({
    id: uid(),
    type: 'spacer',
    height: 20,
  }),
  renderCanvas(block) {
    const wrap = el('div', { className: 'block-spacer' });
    wrap.style.height = `${block.height}px`;
    wrap.style.background = 'repeating-linear-gradient(45deg, transparent, transparent 5px, rgba(0,0,0,0.03) 5px, rgba(0,0,0,0.03) 10px)';
    wrap.style.position = 'relative';
    const label = el('span', { className: 'spacer-label' }, [`${block.height}px`]);
    label.style.position = 'absolute';
    label.style.top = '50%';
    label.style.left = '50%';
    label.style.transform = 'translate(-50%, -50%)';
    label.style.fontSize = '11px';
    label.style.color = '#999';
    wrap.append(label);
    return wrap;
  },
  renderProperties(block, onChange) {
    const wrap = el('div', { className: 'props-group' });
    wrap.append(
      labeledRange('Høyde (px)', block.height, 5, 100, (v) => onChange({ height: v } as Partial<SpacerBlock>)),
    );
    return wrap;
  },
  exportOutlook(block) {
    return `<table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="font-size:1px;line-height:${block.height}px;height:${block.height}px;">&nbsp;</td></tr></table>`;
  },
  exportTeams(block) {
    return `<div style="height:${block.height}px;"></div>`;
  },
});
