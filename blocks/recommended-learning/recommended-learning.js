import {
  appendActions, cardList, decorateLearningBlock, el, labels, learningCard, learningItem, text,
} from '../../scripts/learning-block-utils.js';

export default function decorate(block) {
  decorateLearningBlock(block, 'recommended-learning', (rows, doc) => {
    const items = rows.map((row) => ({
      ...learningItem(row), skills: labels(row.skills), reason: text(row.reason),
    }));
    return cardList(doc, items, (item) => {
      const { article, body } = learningCard(doc, item);
      if (item.skills.length) {
        const skills = el(doc, 'ul', 'learning-tags');
        item.skills.forEach((skill) => skills.append(el(doc, 'li', 'learning-chip', skill)));
        body.append(skills);
      }
      if (item.reason) {
        const reason = el(doc, 'p', 'learning-reason');
        reason.append(el(doc, 'strong', '', 'Recommendation context: '), doc.createTextNode(item.reason));
        body.append(reason);
      }
      appendActions(doc, body, item.title, [{ link: item.action }]);
      return article;
    });
  });
}
