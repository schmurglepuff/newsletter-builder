import type { TextBlock } from '../types/blocks';
import { registerBlock } from './registry';
import { uid } from '../utils/uid';
import { el, labeledSelect, labeledColor, labeledRange } from '../utils/dom';
import { pastePlainText } from '../utils/paste';

registerBlock<TextBlock>({
  type: 'text',
  label: 'Tekst',
  icon: 'T',
  defaultData: () => ({
    id: uid(),
    type: 'text',
    html: '<p>Skriv tekst her...</p>',
    color: '#333333',
    fontSize: 16,
    alignment: 'left',
  }),
  renderCanvas(block) {
    const div = el('div', { className: 'block-text' });
    div.innerHTML = block.html;
    div.style.color = block.color;
    div.style.fontSize = `${block.fontSize}px`;
    div.style.textAlign = block.alignment;
    div.style.padding = '10px 20px';
    div.style.lineHeight = '1.5';
    return div;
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
      onChange({ html: editor.innerHTML } as Partial<TextBlock>);
    });
    editor.addEventListener('paste', pastePlainText);

    const toolbar = el('div', { className: 'richtext-toolbar' });
    const btnBold = el('button', { type: 'button', className: 'rt-btn' }, ['B']);
    btnBold.style.fontWeight = 'bold';
    btnBold.addEventListener('click', () => { document.execCommand('bold'); });
    const btnItalic = el('button', { type: 'button', className: 'rt-btn' }, ['I']);
    btnItalic.style.fontStyle = 'italic';
    btnItalic.addEventListener('click', () => { document.execCommand('italic'); });
    toolbar.append(btnBold, btnItalic);

    const editorWrap = el('div', { className: 'prop-field' });
    editorWrap.append(editorLabel, toolbar, editor);

    wrap.append(
      editorWrap,
      labeledSelect('Justering', [
        { value: 'left', label: 'Venstre' },
        { value: 'center', label: 'Senter' },
        { value: 'right', label: 'Høyre' },
      ], block.alignment, (v) => onChange({ alignment: v as TextBlock['alignment'] } as Partial<TextBlock>)),
      labeledColor('Farge', block.color, (v) => onChange({ color: v } as Partial<TextBlock>)),
      labeledRange('Fontstørrelse', block.fontSize, 10, 36, (v) => onChange({ fontSize: v } as Partial<TextBlock>)),
    );
    return wrap;
  },
  exportOutlook(block) {
    const html = inlineParagraphStyle(block.html, 'margin:0 0 0.6em 0;line-height:1.5;');
    return `<table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:10px 20px;color:${block.color};font-size:${block.fontSize}px;line-height:1.5;text-align:${block.alignment};font-family:Arial,sans-serif;">${html}</td></tr></table>`;
  },
  exportTeams(block) {
    const html = inlineParagraphStyle(block.html, 'margin:0 0 0.6em 0;line-height:1.5;');
    return `<div style="color:${block.color};font-size:${block.fontSize}px;text-align:${block.alignment};">${html}</div>`;
  },
});

function inlineParagraphStyle(html: string, style: string): string {
  return html.replace(/<p(?=\s|>)/g, `<p style="${style}"`);
}
