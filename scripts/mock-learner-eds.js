import { PAGE_BLOCKS } from './mock-learner-page-api.js';
import { LEARNING_BLOCKS, verifyLearningBlock } from './learning-blocks.js';
import prepareEdsBlockAssets from './local-eds-assets.js';
import { PERSONALIZED_HERO, verifyPersonalizedHero } from './personalized-hero-contract.js';
import { COLLECTION_BLOCKS } from './default-blocks.js';
import { verifyLearningCollection } from './learning-collections.js';

export { default as prepareEdsBlockAssets } from './local-eds-assets.js';

export default function prepareLocalEdsAssets(dependencies = {}) {
  return prepareEdsBlockAssets(PAGE_BLOCKS, [
    'styles/mock-learner-page.css', 'styles/learning-blocks.css',
  ], {
    ...dependencies,
    verifyBlock(block, context) {
      return (block.dataset.blockName !== PERSONALIZED_HERO || verifyPersonalizedHero(block))
        && (!COLLECTION_BLOCKS.includes(block.dataset.blockName) || verifyLearningCollection(block))
        && (!LEARNING_BLOCKS.includes(block.dataset.blockName)
        || verifyLearningBlock(block, context))
        && (!dependencies.verifyBlock || dependencies.verifyBlock(block, context));
    },
  });
}
