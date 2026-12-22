import { decorateContinueLearning } from '../../blocks/continue-learning/continue-learning.js';
import { rawBlock } from '../helpers/learning-dom.js';

const data = {
  schemaVersion: 1,
  demoOnly: true,
  source: 'synthetic-demo',
  courses: Array.from({ length: 8 }, (_, index) => ({
    loId: `course:fixture-${index + 1}`,
    title: index === 2
      ? 'A long course title about carefully organizing reusable content and collaborative learning workflows'
      : `Example course ${index + 1}`,
    ...(index === 1 ? {} : {
      description: index === 2
        ? 'A deliberately long description to verify complete readable content and natural wrapping across narrow screens. This fictional course has no relationship to any learner record or catalog.'
        : 'A fictional course description for testing presentation and filtering.',
    }),
    category: index % 2 ? 'Business' : 'Technology',
    ...(index === 0 ? {
      difficulty: 'Intermediate',
      durationMinutes: 45,
      deliveryFormat: 'VILT',
      image: { src: '/icons/nav-my-learning.svg', alt: 'Example learning illustration' },
    } : {}),
    state: 'STARTED',
    progressPercent: [40.125, 2.75, 99.9, 15, 27, 38, 63, 84][index],
    ...(index % 2 ? {} : { action: { href: '#fixture-target', label: 'Resume example' } }),
  })),
};
const root = document.getElementById('fixture');
const cases = ['progress-grid', 'resume-list', 'featured-progress'].flatMap((key) => (
  [1, 2, 4, 8].map((count) => ({ label: `${key}: ${count} course${count === 1 ? '' : 's'}`, key, count }))
));
cases.push(
  { label: 'Resume hero: one course', key: 'resume-hero', count: 1 },
  { label: 'Scrolling row: eight courses', key: 'scrolling-row', count: 8 },
  { label: 'Missing presentation: fallback', count: 2 },
  { label: 'Invalid presentation: fallback', key: 'invalid', count: 2 },
  { label: 'Empty collection', key: 'resume-list', count: 0 },
  {
    label: 'Invalid progress: error state', key: 'resume-list', count: 1, invalid: true,
  },
);

cases.forEach((example) => {
  const section = document.createElement('section');
  section.className = 'fixture-case';
  const heading = document.createElement('h2');
  heading.textContent = example.label;
  const items = data.courses.slice(0, example.count).map((item) => ({ ...item }));
  if (example.invalid) items[0].progressPercent = 100;
  const block = rawBlock('continue-learning', items, document);
  section.append(heading, block);
  root.append(section);
  decorateContinueLearning(block, { presentation: example.key });
});
