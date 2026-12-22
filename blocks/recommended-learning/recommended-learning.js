import {
  appendActions, cardList, decorateLearningBlock, el, instrument, labels, learningCard,
  learningItem, text,
} from '../../scripts/learning-block-utils.js';
import { getAdaptivePresentation } from '../../scripts/adaptive-presentation.js';

const PRESENTATIONS = new Set([
  'discovery-grid', 'featured-discovery', 'format-shelves', 'compact-list',
]);

export function decorateRecommendedLearning(block, { presentation } = {}) {
  decorateLearningBlock(block, 'recommended-learning', (rows, doc) => {
    const items = rows.map((row) => ({
      ...learningItem(row), skills: labels(row.skills), reason: text(row.reason),
    }));
    const formats = new Set(items.map((item) => item.format).filter(Boolean));
    const layout = PRESENTATIONS.has(presentation)
      && (presentation !== 'featured-discovery' || items.length >= 2)
      && (presentation !== 'format-shelves' || formats.size >= 2)
      ? presentation : 'discovery-grid';
    block.dataset.recommendedLearningPresentation = layout;

    const renderCard = (item) => {
      const { article, body } = learningCard(doc, item);
      if (layout === 'format-shelves') {
        const title = body.querySelector('h3');
        const heading = el(doc, 'h4', 'learning-card-title', title.textContent);
        title.replaceWith(instrument(title, heading));
      }
      if (item.skills.length) {
        const skills = el(doc, 'ul', 'learning-tags');
        item.skills.forEach((skill) => skills.append(el(doc, 'li', 'learning-chip', skill)));
        body.append(skills);
      }
      if (item.reason) {
        const reason = el(doc, 'p', 'learning-reason');
        reason.append(el(doc, 'strong', '', 'Recommendation context:'), doc.createTextNode(` ${item.reason}`));
        body.append(reason);
      }
      appendActions(doc, body, item.title, [{ link: item.action }]);
      return article;
    };

    if (layout === 'format-shelves') {
      const groups = [];
      items.forEach((item) => {
        const current = groups[groups.length - 1];
        if (current && current.format === item.format) current.items.push(item);
        else groups.push({ format: item.format, items: [item] });
      });
      const content = el(doc, 'div', 'learning-content recommended-learning-layout-format-shelves');
      groups.forEach((group) => {
        const shelf = el(doc, 'section', `recommended-learning-shelf recommended-learning-shelf-span-${Math.min(group.items.length, 3)}`);
        shelf.append(
          el(doc, 'h3', 'recommended-learning-shelf-heading', group.format || 'Format unavailable'),
          cardList(doc, group.items, renderCard),
        );
        content.append(shelf);
      });
      return content;
    }

    const list = cardList(doc, items, renderCard);
    list.classList.add(`recommended-learning-layout-${layout}`);
    if (layout === 'featured-discovery') {
      list.children[0].classList.add('recommended-learning-featured');
    }
    return list;
  });
}

export default function decorate(block) {
  decorateRecommendedLearning(block, { presentation: getAdaptivePresentation(block, 'recommended-learning') });
}
