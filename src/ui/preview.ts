import { el } from '../utils/dom';

export function showPreview(html: string) {
  const overlay = el('div', { className: 'preview-overlay' });

  const modal = el('div', { className: 'preview-modal' });

  const header = el('div', { className: 'preview-header' });
  const title = el('span', {}, ['Forhåndsvisning']);
  const closeBtn = el('button', { type: 'button' }, ['Lukk']);
  closeBtn.addEventListener('click', () => overlay.remove());
  header.append(title, closeBtn);

  const iframe = el('iframe', { className: 'preview-iframe' });

  modal.append(header, iframe);
  overlay.append(modal);

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.remove();
  });

  document.body.append(overlay);

  // Set srcdoc after appending to DOM
  iframe.srcdoc = html;
}
