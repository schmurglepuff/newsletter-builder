import type { FooterBlock } from '../types/blocks';
import { registerBlock } from './registry';
import { uid } from '../utils/uid';
import { el, labeledSelect, labeledColor, labeledRange } from '../utils/dom';
import { pastePlainText } from '../utils/paste';

registerBlock<FooterBlock>({
  type: 'footer',
  label: 'Bunntekst',
  icon: '⌄',
  defaultData: () => ({
    id: uid(),
    type: 'footer',
    html: '<p style="margin:0;">Bedriftsnavn AS | <a href="#">Avmeld</a></p>',
    color: '#999999',
    fontSize: 12,
    alignment: 'center',
  }),
  renderCanvas(block) {
    const wrap = el('div', { className: 'block-footer' });
    wrap.style.padding = '10px 20px';
    wrap.style.color = block.color;
    wrap.style.fontSize = `${block.fontSize}px`;
    wrap.style.textAlign = block.alignment;
    wrap.style.lineHeight = '1.4';
    wrap.innerHTML = block.html;
    return wrap;
  },
  renderProperties(block, onChange) {
    const wrap = el('div', { className: 'props-group' });

    const editorLabel = el('label', {}, ['Innhold']);
    const editor = el('div', {
      className: 'prop-richtext',
      contenteditable: 'true',
    });
    editor.innerHTML = block.html;
    editor.addEventListener('input', () => {
      onChange({ html: editor.innerHTML } as Partial<FooterBlock>);
    });
    editor.addEventListener('paste', pastePlainText);

    const editorWrap = el('div', { className: 'prop-field' });
    editorWrap.append(editorLabel, editor);

    wrap.append(
      editorWrap,
      labeledSelect('Justering', [
        { value: 'left', label: 'Venstre' },
        { value: 'center', label: 'Senter' },
        { value: 'right', label: 'Høyre' },
      ], block.alignment, (v) => onChange({ alignment: v as FooterBlock['alignment'] } as Partial<FooterBlock>)),
      labeledColor('Farge', block.color, (v) => onChange({ color: v } as Partial<FooterBlock>)),
      labeledRange('Fontstørrelse', block.fontSize, 8, 20, (v) => onChange({ fontSize: v } as Partial<FooterBlock>)),
    );
    return wrap;
  },
  exportOutlook(block) {
    return `<table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:10px 20px;color:${block.color};font-size:${block.fontSize}px;text-align:${block.alignment};line-height:1.4;font-family:Arial,sans-serif;">${block.html}</td></tr></table>`;
  },
  exportTeams(block) {
    return `<div style="color:${block.color};font-size:${block.fontSize}px;text-align:${block.alignment};">${block.html}</div>`;
  },
});
