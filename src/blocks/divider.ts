import type { DividerBlock } from '../types/blocks';
import { registerBlock } from './registry';
import { uid } from '../utils/uid';
import { el, labeledColor, labeledRange } from '../utils/dom';

registerBlock<DividerBlock>({
  type: 'divider',
  label: 'Skillelinje',
  icon: '—',
  defaultData: () => ({
    id: uid(),
    type: 'divider',
    color: '#cccccc',
    thickness: 1,
    width: 100,
  }),
  renderCanvas(block) {
    const wrap = el('div', { className: 'block-divider' });
    wrap.style.padding = '10px 20px';
    wrap.style.textAlign = 'center';
    const hr = el('hr');
    hr.style.border = 'none';
    hr.style.borderTop = `${block.thickness}px solid ${block.color}`;
    hr.style.width = `${block.width}%`;
    hr.style.margin = '0 auto';
    wrap.append(hr);
    return wrap;
  },
  renderProperties(block, onChange) {
    const wrap = el('div', { className: 'props-group' });
    wrap.append(
      labeledColor('Farge', block.color, (v) => onChange({ color: v } as Partial<DividerBlock>)),
      labeledRange('Tykkelse', block.thickness, 1, 10, (v) => onChange({ thickness: v } as Partial<DividerBlock>)),
      labeledRange('Bredde (%)', block.width, 10, 100, (v) => onChange({ width: v } as Partial<DividerBlock>)),
    );
    return wrap;
  },
  exportOutlook(block) {
    return `<table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:10px 20px;text-align:center;"><table width="${block.width}%" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td style="border-top:${block.thickness}px solid ${block.color};font-size:1px;line-height:1px;">&nbsp;</td></tr></table></td></tr></table>`;
  },
  exportTeams(block) {
    return `<hr style="border:none;border-top:${block.thickness}px solid ${block.color};width:${block.width}%;" />`;
  },
});
