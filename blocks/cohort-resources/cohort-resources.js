import { decoratePremium, node } from '../../scripts/premium-hub-data.js';

export default function decorate(block) {
  decoratePremium(block, (doc, target, data) => {
    target.classList.add('simple');
    const container = node(doc, 'div', 'resources-container resources-simple-container');
    container.append(node(doc, 'h2', 'resources-title', 'Cohort resources / shared files'));
    const list = node(doc, 'div', 'resources-simple-list');
    data.resources.items.forEach((record) => {
      const link = node(doc, 'a', 'resources-simple-row');
      link.dataset.id = record.id;
      link.dataset.type = record.type.toLowerCase();
      link.setAttribute('href', record.href);
      if (record.download) link.setAttribute('download', '');
      link.append(
        node(doc, 'span', 'resources-name', record.title),
        node(doc, 'span', 'badge badge-xs badge-primary', record.type),
      );
      list.append(link);
    });
    if (!data.resources.items.length) {
      list.append(node(
        doc,
        'p',
        'premium-unavailable',
        data.resources.status === 'available' ? 'No shared files yet.' : 'Resource data unavailable.',
      ));
    }
    container.append(list);
    target.replaceChildren(container);
  });
}
