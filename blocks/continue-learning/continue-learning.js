import {
  appendActions, appendProgress, appendState, cardList, decorateLearningBlock,
  el, learningCard, learningItem, stateProgress,
} from '../../scripts/learning-block-utils.js';

export default function decorate(block) {
  decorateLearningBlock(block, 'continue-learning', (rows, doc) => {
    const items = rows.map((row) => ({
      ...learningItem(row, 'course'), ...stateProgress(row, { started: true }),
    }));
    const list = cardList(doc, items, (item) => {
      const { article, body } = learningCard(doc, item);
      if (item.format) {
        const format = el(doc, 'span', 'continue-learning-format', item.format);
        format.setAttribute('aria-hidden', 'true');
        article.append(format);
      }
      appendState(doc, body, item.state);
      appendProgress(doc, body, item.progress, item.progressText, `Learning progress for ${item.title}`, item.state);
      const description = body.querySelector('.learning-description');
      if (description) {
        const details = el(doc, 'details', 'continue-learning-details');
        details.append(el(doc, 'summary', '', 'Course details'), description);
        body.append(details);
      }
      appendActions(doc, body, item.title, [{ link: item.action, variant: 'primary' }]);
      return article;
    });
    const categories = [...new Set(items.map((item) => item.category).filter(Boolean))];
    if (!categories.length) return list;
    const choices = categories.length > 1 || items.some((item) => !item.category)
      ? [null, ...categories] : categories;
    const content = el(doc, 'div', 'learning-content continue-learning-content');
    const filters = el(doc, 'div', 'continue-learning-filters');
    filters.setAttribute('role', 'group');
    filters.setAttribute('aria-label', 'Filter continue learning by category');
    const buttons = choices.map((category, index) => {
      const button = el(doc, 'button', '', category ?? 'All');
      button.type = 'button';
      button.setAttribute('aria-pressed', String(index === 0));
      button.addEventListener('click', () => {
        [...list.children].forEach((card, cardIndex) => {
          card.hidden = category !== null && items[cardIndex].category !== category;
        });
        buttons.forEach((filter) => filter.setAttribute('aria-pressed', String(filter === button)));
      });
      filters.append(button);
      return button;
    });
    content.append(filters, list);
    return content;
  });
}
