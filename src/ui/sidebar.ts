import Sortable from 'sortablejs';
import { getAllBlockDefs } from '../blocks/registry';
import { el } from '../utils/dom';

export function initSidebar(container: HTMLElement) {
  const title = el('div', { className: 'sidebar-title' }, ['Blokker']);
  container.append(title);

  const list = el('div', { className: 'sidebar-list' });

  for (const def of getAllBlockDefs()) {
    const item = el('div', { className: 'sidebar-block' });
    item.dataset.blockType = def.type;
    const icon = el('span', { className: 'block-icon' }, [def.icon]);
    const label = el('span', {}, [def.label]);
    item.append(icon, label);
    list.append(item);
  }

  container.append(list);

  Sortable.create(list, {
    group: { name: 'blocks', pull: 'clone', put: false },
    sort: false,
    animation: 150,
  });
}
