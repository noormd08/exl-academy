import { decorateRecommendedLearning } from '../../blocks/recommended-learning/recommended-learning.js';
import { rawBlock } from '../helpers/learning-dom.js';

const data = {
  schemaVersion: 1,
  demoOnly: true,
  source: 'synthetic-demo',
  items: Array.from({ length: 8 }, (_, index) => ({
    kind: index === 1 ? 'learningProgram' : 'course',
    loId: `${index === 1 ? 'learningProgram' : 'course'}:fixture-${index + 1}`,
    title: index === 2
      ? 'A long example title about organizing reusable content and collaborative learning workflows'
      : `Example learning ${index + 1}`,
    ...(index === 1 ? {} : {
      description: index === 2
        ? 'A deliberately long description to verify complete readable content and natural wrapping across narrow screens. This fictional example is not drawn from learner activity.'
        : 'A fictional description for testing presentation and selected order.',
    }),
    ...(index < 6 ? { deliveryFormat: ['On-Demand', 'On-Demand', 'VILT', 'On-Demand', 'Blended', 'Instructor-Led'][index] } : {}),
    ...(index === 0 ? {
      category: 'Technology',
      difficulty: 'Intermediate',
      durationMinutes: 45,
      skills: ['Analysis', 'Design'],
      reason: 'Explicit example context.',
      image: { src: '/icons/nav-my-learning.svg', alt: 'Example learning illustration' },
    } : {}),
    ...(index % 2 ? {} : { action: { href: '#fixture-target', label: 'View example' } }),
  })),
};
const root = document.getElementById('fixture');
const cases = [
  'discovery-grid', 'featured-discovery', 'format-shelves', 'compact-list',
].flatMap((key) => (
  [1, 2, 4, 8].map((count) => ({
    label: `${key}: ${count} recommendation${count === 1 ? '' : 's'}`, key, count,
  }))
));
cases.push(
  {
    label: 'Format shelves: three different formats', key: 'format-shelves', indexes: [2, 4, 5],
  },
  { label: 'Missing presentation: fallback', count: 2 },
  { label: 'Invalid presentation: fallback', key: 'invalid', count: 2 },
  { label: 'Empty selection', key: 'compact-list', count: 0 },
  {
    label: 'Invalid source: error state', key: 'compact-list', count: 1, invalid: true,
  },
);

cases.forEach((example) => {
  const section = document.createElement('section');
  section.className = 'fixture-case';
  const heading = document.createElement('h2');
  heading.textContent = example.label;
  const records = (example.indexes
    ? example.indexes.map((index) => data.items[index])
    : data.items.slice(0, example.count)).map((item) => ({ ...item }));
  if (example.invalid) records[0].kind = 'cohort';
  const block = rawBlock('recommended-learning', records, document);
  section.append(heading, block);
  root.append(section);
  decorateRecommendedLearning(block, { presentation: example.key });
});
