export const LEARNING_BLOCKS = Object.freeze([
  'learning-spotlight', 'learning-stats', 'continue-learning', 'recommended-learning',
  'learning-path', 'skills-development', 'explore-categories', 'achievements',
]);

export function verifyLearningBlock(block, { authored = false } = {}) {
  if (block.dataset.learningState === 'invalid') {
    return authored && block.classList.contains('learning-block')
      && block.children.length === 1
      && block.querySelectorAll(':scope > .learning-error[role="alert"]').length === 1;
  }
  if (block.dataset.learningState === 'empty') return block.hidden && !block.children.length;
  return block.dataset.learningState === 'ready'
    && block.classList.contains('learning-block')
    && block.querySelectorAll(':scope > .learning-header > h2').length === 1
    && block.querySelectorAll(':scope > .learning-content').length === 1;
}

export async function prepareLearningBlockAssets(dependencies = {}) {
  const { default: prepareEdsBlockAssets } = await import('./local-eds-assets.js');
  return prepareEdsBlockAssets(LEARNING_BLOCKS, 'styles/learning-blocks.css', {
    ...dependencies,
    verifyBlock: verifyLearningBlock,
  });
}

export default async function prepareAuthoredLearningBlocks(main, dependencies) {
  if (!main.querySelector(LEARNING_BLOCKS.map((name) => `.${name}`).join(','))) return null;
  const assets = await prepareLearningBlockAssets(dependencies);
  await assets.decorateBlocks(main);
  return assets;
}
