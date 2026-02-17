import type { SocialBlock, SocialPlatform } from '../types/blocks';
import { registerBlock } from './registry';
import { uid } from '../utils/uid';
import { el, labeledInput, labeledSelect, labeledRange } from '../utils/dom';

const SOCIAL_ICONS: Record<SocialPlatform, { label: string; color: string; svg: string }> = {
  facebook: {
    label: 'Facebook',
    color: '#1877f2',
    svg: '<path d="M24 12.073c0-6.627-5.373-12-12-12S0 5.446 0 12.073c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>',
  },
  twitter: {
    label: 'X / Twitter',
    color: '#000000',
    svg: '<path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>',
  },
  linkedin: {
    label: 'LinkedIn',
    color: '#0a66c2',
    svg: '<path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>',
  },
  instagram: {
    label: 'Instagram',
    color: '#e4405f',
    svg: '<path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678a6.162 6.162 0 100 12.324 6.162 6.162 0 100-12.324zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405a1.441 1.441 0 11-2.882 0 1.441 1.441 0 012.882 0z"/>',
  },
  youtube: {
    label: 'YouTube',
    color: '#ff0000',
    svg: '<path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>',
  },
};

const ALL_PLATFORMS: SocialPlatform[] = ['facebook', 'twitter', 'linkedin', 'instagram', 'youtube'];

registerBlock<SocialBlock>({
  type: 'social',
  label: 'Sosiale medier',
  icon: '♥',
  defaultData: () => ({
    id: uid(),
    type: 'social',
    platforms: [
      { platform: 'facebook', url: 'https://facebook.com' },
      { platform: 'linkedin', url: 'https://linkedin.com' },
    ],
    iconSize: 32,
    alignment: 'center',
  }),
  renderCanvas(block) {
    const wrap = el('div', { className: 'block-social' });
    wrap.style.textAlign = block.alignment;
    wrap.style.padding = '10px 20px';
    for (const p of block.platforms) {
      const info = SOCIAL_ICONS[p.platform];
      const link = el('a', { href: '#', title: info.label });
      link.style.display = 'inline-block';
      link.style.margin = '0 6px';
      link.addEventListener('click', (e) => e.preventDefault());
      link.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${block.iconSize}" height="${block.iconSize}" viewBox="0 0 24 24" fill="${info.color}">${info.svg}</svg>`;
      wrap.append(link);
    }
    return wrap;
  },
  renderProperties(block, onChange) {
    const wrap = el('div', { className: 'props-group' });

    wrap.append(
      labeledRange('Ikonstørrelse', block.iconSize, 16, 48, (v) => onChange({ iconSize: v } as Partial<SocialBlock>)),
      labeledSelect('Justering', [
        { value: 'left', label: 'Venstre' },
        { value: 'center', label: 'Senter' },
        { value: 'right', label: 'Høyre' },
      ], block.alignment, (v) => onChange({ alignment: v as SocialBlock['alignment'] } as Partial<SocialBlock>)),
    );

    const platformsLabel = el('label', {}, ['Plattformer']);
    wrap.append(platformsLabel);

    for (let i = 0; i < block.platforms.length; i++) {
      const p = block.platforms[i];
      const row = el('div', { className: 'social-row' });
      row.style.display = 'flex';
      row.style.gap = '4px';
      row.style.marginBottom = '4px';
      row.style.alignItems = 'center';

      const selectEl = el('select');
      for (const plat of ALL_PLATFORMS) {
        const o = el('option', { value: plat }, [SOCIAL_ICONS[plat].label]);
        if (plat === p.platform) o.selected = true;
        selectEl.append(o);
      }
      selectEl.addEventListener('change', () => {
        const updated = [...block.platforms];
        updated[i] = { ...updated[i], platform: selectEl.value as SocialPlatform };
        onChange({ platforms: updated } as Partial<SocialBlock>);
      });

      const urlInput = el('input', { type: 'text', value: p.url, placeholder: 'URL' });
      urlInput.style.flex = '1';
      urlInput.addEventListener('input', () => {
        const updated = [...block.platforms];
        updated[i] = { ...updated[i], url: urlInput.value };
        onChange({ platforms: updated } as Partial<SocialBlock>);
      });

      const removeBtn = el('button', { type: 'button', className: 'btn-small btn-danger' }, ['×']);
      removeBtn.addEventListener('click', () => {
        const updated = block.platforms.filter((_, j) => j !== i);
        onChange({ platforms: updated } as Partial<SocialBlock>);
      });

      row.append(selectEl, urlInput, removeBtn);
      wrap.append(row);
    }

    const addBtn = el('button', { type: 'button', className: 'btn-small' }, ['+ Legg til']);
    addBtn.addEventListener('click', () => {
      const used = new Set(block.platforms.map((p) => p.platform));
      const next = ALL_PLATFORMS.find((p) => !used.has(p)) || 'facebook';
      onChange({ platforms: [...block.platforms, { platform: next, url: 'https://' }] } as Partial<SocialBlock>);
    });
    wrap.append(addBtn);

    return wrap;
  },
  exportOutlook(block) {
    const icons = block.platforms.map((p) => {
      const info = SOCIAL_ICONS[p.platform];
      return `<a href="${escAttr(p.url)}" target="_blank" style="display:inline-block;margin:0 6px;"><img src="https://img.icons8.com/color/${block.iconSize}/${p.platform}.png" alt="${info.label}" width="${block.iconSize}" height="${block.iconSize}" style="border:0;display:inline-block;" /></a>`;
    }).join('');
    return `<table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:10px 20px;text-align:${block.alignment};">${icons}</td></tr></table>`;
  },
  exportTeams(block) {
    const links = block.platforms.map((p) => {
      const info = SOCIAL_ICONS[p.platform];
      return `<a href="${escAttr(p.url)}">${info.label}</a>`;
    }).join(' | ');
    return `<p style="text-align:${block.alignment};">${links}</p>`;
  },
});

function escAttr(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
