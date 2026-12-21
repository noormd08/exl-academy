import {
  decoratePremium, node, hubAction, safeHubUrl,
} from '../../scripts/premium-hub-data.js';

export default function decorate(block) {
  decoratePremium(block, (doc, target, data) => {
    const container = node(doc, 'div', 'cdbs-container');
    container.append(node(doc, 'h2', 'cdbs-title', 'Your cohort discussion board'));
    const list = node(doc, 'div', 'cdbs-list');
    data.discussions.items.forEach((record) => {
      const item = node(doc, 'div', 'cdbs-item');
      const avatar = node(doc, 'div', 'cdbs-avatar');
      if (safeHubUrl(record.avatar)) {
        const image = node(doc, 'img');
        image.setAttribute('src', record.avatar);
        image.setAttribute('alt', record.author);
        avatar.append(image);
      } else {
        const fallback = node(doc, 'span', 'cdbs-avatar-fallback avatar-gradient-red', record.author.slice(0, 1));
        fallback.setAttribute('aria-label', record.author);
        avatar.append(fallback);
      }
      const content = node(doc, 'div', 'cdbs-content');
      content.append(
        node(doc, 'h3', 'cdbs-subject', record.subject),
        node(doc, 'p', 'cdbs-author', record.author),
        node(doc, 'p', 'cdbs-description', record.description),
      );
      const count = node(doc, 'span', 'cdbs-comment-count', `${record.commentCount} comments`);
      item.append(avatar, content, count);
      list.append(item);
    });
    if (!data.discussions.items.length) {
      list.append(node(
        doc,
        'p',
        'premium-unavailable',
        data.discussions.status === 'available' ? 'No discussions yet.' : 'Discussion data unavailable.',
      ));
    }
    const actions = node(doc, 'div', 'cdbs-actions');
    actions.append(hubAction(doc, 'View all', data.discussions.viewAll));
    container.append(list, actions);
    target.replaceChildren(container);
  });
}
