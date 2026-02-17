import type { ImageBlock } from '../types/blocks';
import { registerBlock } from './registry';
import { uid } from '../utils/uid';
import { el, labeledInput, labeledSelect, labeledRange } from '../utils/dom';

registerBlock<ImageBlock>({
  type: 'image',
  label: 'Bilde',
  icon: '🖼',
  defaultData: () => ({
    id: uid(),
    type: 'image',
    src: '',
    alt: '',
    width: 100,
    alignment: 'center',
    cropHeight: 0,
    objectPositionX: 50,
    objectPositionY: 50,
  }),
  renderCanvas(block) {
    const wrap = el('div', { className: 'block-image' });
    wrap.style.textAlign = block.alignment;
    wrap.style.padding = '10px 20px';
    if (block.src) {
      if (block.cropHeight > 0) {
        // Cropped: use a container with overflow hidden
        const container = el('div', { className: 'image-crop-container' });
        container.style.width = `${block.width}%`;
        container.style.height = `${block.cropHeight}px`;
        container.style.overflow = 'hidden';
        container.style.display = 'inline-block';
        container.style.position = 'relative';

        const img = el('img', { src: block.src, alt: block.alt });
        img.style.width = '100%';
        img.style.height = '100%';
        img.style.objectFit = 'cover';
        img.style.objectPosition = `${block.objectPositionX}% ${block.objectPositionY}%`;
        img.style.display = 'block';

        container.append(img);
        wrap.append(container);
      } else {
        const img = el('img', { src: block.src, alt: block.alt });
        img.style.width = `${block.width}%`;
        img.style.maxWidth = '100%';
        img.style.height = 'auto';
        img.style.display = 'inline-block';
        wrap.append(img);
      }
    } else {
      const placeholder = el('div', { className: 'image-placeholder' }, ['Klikk for å legge til bilde']);
      placeholder.style.background = '#f0f0f0';
      placeholder.style.padding = '40px';
      placeholder.style.color = '#999';
      placeholder.style.textAlign = 'center';
      placeholder.style.border = '2px dashed #ccc';
      wrap.append(placeholder);
    }
    return wrap;
  },
  renderProperties(block, onChange) {
    const wrap = el('div', { className: 'props-group' });

    const fileField = el('div', { className: 'prop-field' });
    const fileLabel = el('label', {}, ['Last opp bilde']);
    const fileInput = el('input', { type: 'file', accept: 'image/*' });
    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        onChange({ src: reader.result as string } as Partial<ImageBlock>);
      };
      reader.readAsDataURL(file);
    });
    fileField.append(fileLabel, fileInput);

    const cropFields: HTMLElement[] = [];
    if (block.cropHeight > 0) {
      cropFields.push(
        labeledRange('Fokus horisontalt (%)', block.objectPositionX, 0, 100, (v) =>
          onChange({ objectPositionX: v } as Partial<ImageBlock>)),
        labeledRange('Fokus vertikalt (%)', block.objectPositionY, 0, 100, (v) =>
          onChange({ objectPositionY: v } as Partial<ImageBlock>)),
      );
    }

    wrap.append(
      labeledInput('Bilde-URL', 'text', block.src, (v) => onChange({ src: v } as Partial<ImageBlock>)),
      fileField,
      labeledInput('Alt-tekst', 'text', block.alt, (v) => onChange({ alt: v } as Partial<ImageBlock>)),
      labeledRange('Bredde (%)', block.width, 10, 100, (v) => onChange({ width: v } as Partial<ImageBlock>)),
      labeledRange('Beskjæringshøyde (0 = auto)', block.cropHeight, 0, 500, (v) =>
        onChange({ cropHeight: v } as Partial<ImageBlock>)),
      ...cropFields,
      labeledSelect('Justering', [
        { value: 'left', label: 'Venstre' },
        { value: 'center', label: 'Senter' },
        { value: 'right', label: 'Høyre' },
      ], block.alignment, (v) => onChange({ alignment: v as ImageBlock['alignment'] } as Partial<ImageBlock>)),
    );
    return wrap;
  },
  exportOutlook(block) {
    if (!block.src) return '';
    if (block.cropHeight > 0) {
      const imgWidth = Math.round(600 * block.width / 100);
      return `<table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:10px 20px;text-align:${block.alignment};">
<!--[if mso]>
<v:rect xmlns:v="urn:schemas-microsoft-com:vml" style="width:${imgWidth}px;height:${block.cropHeight}px;" stroked="false">
<v:fill type="frame" src="${escAttr(block.src)}" style="position:relative;left:${block.objectPositionX}%;top:${block.objectPositionY}%;" />
</v:rect>
<![endif]-->
<!--[if !mso]><!-->
<div style="display:inline-block;width:${imgWidth}px;height:${block.cropHeight}px;overflow:hidden;">
<img src="${escAttr(block.src)}" alt="${escAttr(block.alt)}" style="width:100%;height:100%;object-fit:cover;object-position:${block.objectPositionX}% ${block.objectPositionY}%;border:0;" />
</div>
<!--<![endif]-->
</td></tr></table>`;
    }
    return `<table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:10px 20px;text-align:${block.alignment};"><img src="${escAttr(block.src)}" alt="${escAttr(block.alt)}" width="${Math.round(600 * block.width / 100)}" style="display:inline-block;max-width:100%;height:auto;border:0;" /></td></tr></table>`;
  },
  exportTeams(block) {
    if (!block.src) return '';
    if (block.cropHeight > 0) {
      return `<p style="text-align:${block.alignment};"><img src="${escAttr(block.src)}" alt="${escAttr(block.alt)}" style="width:${block.width}%;height:${block.cropHeight}px;object-fit:cover;object-position:${block.objectPositionX}% ${block.objectPositionY}%;" /></p>`;
    }
    return `<p style="text-align:${block.alignment};"><img src="${escAttr(block.src)}" alt="${escAttr(block.alt)}" style="width:${block.width}%;max-width:100%;height:auto;" /></p>`;
  },
});

function escAttr(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
