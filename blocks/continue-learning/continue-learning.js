import {
  appendActions, appendProgress, appendState, cardList, decorateLearningBlock,
  learningCard, learningItem, stateProgress,
} from '../../scripts/learning-block-utils.js';

export default function decorate(block) {
  decorateLearningBlock(block, 'continue-learning', (rows, doc) => {
    const items = rows.map((row) => ({
      ...learningItem(row, 'course'), ...stateProgress(row, { started: true }),
    }));
    return cardList(doc, items, (item) => {
      const { article, body } = learningCard(doc, item);
      appendState(doc, body, item.state);
      appendProgress(doc, body, item.progress, item.progressText, `Learning progress for ${item.title}`, item.state);
      appendActions(doc, body, item.title, [{ link: item.action, variant: 'primary' }]);
      return article;
    });
  });
}
