import {
  action, appendActions, decorateLearningBlock, learningCard, learningItem, requireContent,
} from '../../scripts/learning-block-utils.js';

export default function decorate(block) {
  decorateLearningBlock(block, 'learning-spotlight', (rows, doc) => {
    requireContent(rows.length === 1, 'Spotlight requires one supplied feature.');
    const item = learningItem(rows[0]);
    const secondary = action(rows[0].secondaryAction);
    const { article, body, media } = learningCard(doc, item);
    article.classList.add('learning-content', 'learning-feature');
    if (media) article.append(media);
    appendActions(doc, body, item.title, [
      { link: item.action, variant: 'accent' },
      { link: secondary, variant: 'secondary' },
    ]);
    return article;
  });
}
