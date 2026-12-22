export const ADAPTIVE_CAPABILITIES = Object.freeze([
  'continueLearningPresentationV1',
  'recommendedLearningPresentationV1',
  'learningPathPresentationV1',
  'recommendedLearningsPresentationV1',
  'personalizedLearningPathsPresentationV1',
]);

const keys = Object.freeze({
  'continue-learning': ['progress-grid', 'resume-list', 'featured-progress', 'resume-hero', 'scrolling-row'],
  'recommended-learning': ['discovery-grid', 'featured-discovery', 'format-shelves', 'compact-list'],
  'learning-path': ['guided-timeline', 'compact-stepper'],
  'recommended-learnings': ['mixed-shelf', 'featured-shelf', 'role-shelf', 'single-recommendation'],
  'personalized-learning-paths': [
    'status-grouped', 'continue-path-hero', 'path-list', 'single-path', 'title-led-tiles',
  ],
});
const handoffs = new WeakMap();

export function normalizeAdaptiveHandoff(block, value) {
  if (!Object.hasOwn(keys, block) || !value || typeof value !== 'object' || Array.isArray(value)
    || Object.keys(value).sort().join(',') !== 'block,presentation,version'
    || value.block !== block || value.version !== 1
    || !keys[block].includes(value.presentation)) return null;
  return { block, version: 1, presentation: value.presentation };
}

export function bindAdaptiveHandoff(block, name, value) {
  const handoff = normalizeAdaptiveHandoff(name, value);
  if (!block) return;
  handoffs.delete(block);
  if (handoff && block.classList.contains(name)) handoffs.set(block, handoff);
}

export function getAdaptivePresentation(block, name) {
  const handoff = handoffs.get(block);
  return handoff?.block === name ? handoff.presentation : undefined;
}
