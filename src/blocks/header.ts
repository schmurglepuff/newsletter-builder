import type { HeaderBlock } from '../types/blocks';
import { registerBlock } from './registry';
import { uid } from '../utils/uid';
import { el, labeledInput, labeledSelect, labeledColor, labeledRange } from '../utils/dom';

registerBlock<HeaderBlock>({
  type: 'header',
  label: 'Overskrift',
  icon: 'H',
  defaultData: () => ({
    id: uid(),
    type: 'header',
    tag: 'h1',
    text: 'Overskrift',
    color: '#333333',
    alignment: 'center',
    fontSize: 28,
  }),
  renderCanvas(block) {
    const heading = el(block.tag, {
      className: 'block-header',
    }, [block.text]);
    heading.style.color = block.color;
    heading.style.textAlign = block.alignment;
    heading.style.fontSize = `${block.fontSize}px`;
    heading.style.margin = '0';
    heading.style.padding = '10px 20px';
    return heading;
  },
  renderProperties(block, onChange) {
    const wrap = el('div', { className: 'props-group' });
    wrap.append(
      labeledInput('Tekst', 'text', block.text, (v) => onChange({ text: v } as Partial<HeaderBlock>)),
      labeledSelect('Tag', [
        { value: 'h1', label: 'H1' },
        { value: 'h2', label: 'H2' },
      ], block.tag, (v) => onChange({ tag: v as 'h1' | 'h2' } as Partial<HeaderBlock>)),
      labeledSelect('Justering', [
        { value: 'left', label: 'Venstre' },
        { value: 'center', label: 'Senter' },
        { value: 'right', label: 'Høyre' },
      ], block.alignment, (v) => onChange({ alignment: v as HeaderBlock['alignment'] } as Partial<HeaderBlock>)),
      labeledColor('Farge', block.color, (v) => onChange({ color: v } as Partial<HeaderBlock>)),
      labeledRange('Fontstørrelse', block.fontSize, 12, 60, (v) => onChange({ fontSize: v } as Partial<HeaderBlock>)),
    );
    return wrap;
  },
  exportOutlook(block) {
    return `<table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:10px 20px;text-align:${block.alignment};"><${block.tag} style="margin:0;color:${block.color};font-size:${block.fontSize}px;font-family:Arial,sans-serif;">${escHtml(block.text)}</${block.tag}></td></tr></table>`;
  },
  exportTeams(block) {
    return `<${block.tag} style="color:${block.color};text-align:${block.alignment};">${escHtml(block.text)}</${block.tag}>`;
  },
});

function escHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
