import type { ButtonBlock } from '../types/blocks';
import { registerBlock } from './registry';
import { uid } from '../utils/uid';
import { el, labeledInput, labeledSelect, labeledColor, labeledRange } from '../utils/dom';

registerBlock<ButtonBlock>({
  type: 'button',
  label: 'Knapp',
  icon: '▶',
  defaultData: () => ({
    id: uid(),
    type: 'button',
    text: 'Klikk her',
    url: 'https://',
    bgColor: '#0078d4',
    textColor: '#ffffff',
    borderRadius: 4,
    alignment: 'center',
  }),
  renderCanvas(block) {
    const wrap = el('div', { className: 'block-button' });
    wrap.style.textAlign = block.alignment;
    wrap.style.padding = '10px 20px';
    const btn = el('a', { href: '#', className: 'canvas-btn' }, [block.text]);
    btn.style.display = 'inline-block';
    btn.style.padding = '12px 24px';
    btn.style.backgroundColor = block.bgColor;
    btn.style.color = block.textColor;
    btn.style.borderRadius = `${block.borderRadius}px`;
    btn.style.textDecoration = 'none';
    btn.style.fontFamily = 'Arial, sans-serif';
    btn.style.fontSize = '16px';
    btn.style.fontWeight = 'bold';
    btn.addEventListener('click', (e) => e.preventDefault());
    wrap.append(btn);
    return wrap;
  },
  renderProperties(block, onChange) {
    const wrap = el('div', { className: 'props-group' });
    wrap.append(
      labeledInput('Tekst', 'text', block.text, (v) => onChange({ text: v } as Partial<ButtonBlock>)),
      labeledInput('URL', 'url', block.url, (v) => onChange({ url: v } as Partial<ButtonBlock>)),
      labeledColor('Bakgrunnsfarge', block.bgColor, (v) => onChange({ bgColor: v } as Partial<ButtonBlock>)),
      labeledColor('Tekstfarge', block.textColor, (v) => onChange({ textColor: v } as Partial<ButtonBlock>)),
      labeledRange('Hjørneradius', block.borderRadius, 0, 30, (v) => onChange({ borderRadius: v } as Partial<ButtonBlock>)),
      labeledSelect('Justering', [
        { value: 'left', label: 'Venstre' },
        { value: 'center', label: 'Senter' },
        { value: 'right', label: 'Høyre' },
      ], block.alignment, (v) => onChange({ alignment: v as ButtonBlock['alignment'] } as Partial<ButtonBlock>)),
    );
    return wrap;
  },
  exportOutlook(block) {
    const w = 200;
    const h = 44;
    const arcSize = Math.round((block.borderRadius / h) * 100);
    return `<table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:10px 20px;text-align:${block.alignment};">
<!--[if mso]>
<v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${escAttr(block.url)}" style="height:${h}px;v-text-anchor:middle;width:${w}px;" arcsize="${arcSize}%" strokecolor="${block.bgColor}" fillcolor="${block.bgColor}">
<w:anchorlock/>
<center style="color:${block.textColor};font-family:Arial,sans-serif;font-size:16px;font-weight:bold;">${escHtml(block.text)}</center>
</v:roundrect>
<![endif]-->
<!--[if !mso]><!-->
<a href="${escAttr(block.url)}" target="_blank" style="display:inline-block;padding:12px 24px;background-color:${block.bgColor};color:${block.textColor};border-radius:${block.borderRadius}px;text-decoration:none;font-family:Arial,sans-serif;font-size:16px;font-weight:bold;">${escHtml(block.text)}</a>
<!--<![endif]-->
</td></tr></table>`;
  },
  exportTeams(block) {
    return `<p style="text-align:${block.alignment};"><a href="${escAttr(block.url)}" style="display:inline-block;padding:12px 24px;background-color:${block.bgColor};color:${block.textColor};border-radius:${block.borderRadius}px;text-decoration:none;font-weight:bold;">${escHtml(block.text)}</a></p>`;
  },
});

function escHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function escAttr(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
