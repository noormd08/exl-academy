import {
  action, appendActions, appendImage, basicCard, cardList, CATEGORIES, choice,
  decorateLearningBlock, el, image, labels, number, requireContent, text,
} from '../../scripts/learning-block-utils.js';

export default function decorate(block) {
  decorateLearningBlock(block, 'explore-categories', (rows, doc) => {
    const items = rows.map((row) => ({
      source: row,
      title: choice(row.category, CATEGORIES, true),
      description: text(row.description),
      count: number(row.courseCount, { integer: true }),
      subcategories: labels(row.subcategories),
      image: image(row.image),
      action: action(row.action),
    }));
    requireContent(new Set(items.map((item) => item.title)).size === items.length, 'Duplicate supplied category.');
    return cardList(doc, items, (item) => {
      const { article, body } = basicCard(doc, item);
      if (item.count !== null) body.append(el(doc, 'p', 'learning-category-count', `${text(item.source.courseCount)} courses`));
      if (item.subcategories.length) body.append(el(doc, 'p', 'learning-meta-label', item.subcategories.join(', ')));
      appendImage(doc, article, item.image);
      appendActions(doc, body, item.title, [{ link: item.action }]);
      return article;
    });
  });
}
