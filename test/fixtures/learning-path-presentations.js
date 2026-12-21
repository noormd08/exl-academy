import { decorateLearningPath } from '../../blocks/learning-path/learning-path.js';
import { rawBlock } from '../helpers/learning-dom.js';

const data = {
  schemaVersion: 1,
  demoOnly: true,
  source: 'synthetic-demo',
  summary: {
    kind: 'summary',
    loId: 'learningProgram:fixture-path',
    title: 'Example program',
    description: 'A fictional program summary supplied for this fixture.',
    state: 'STARTED',
    progressPercent: 41.625,
  },
  steps: [
    {
      kind: 'course',
      loId: 'course:fixture-one',
      title: 'Example course one',
      state: 'ENROLLED',
      progressPercent: 0,
      access: 'AVAILABLE',
      action: { href: '#fixture-target', label: 'View example' },
    },
    {
      kind: 'course',
      loId: 'course:fixture-two',
      title: 'A long example step title about organizing collaborative learning and reusable content',
      description: 'A deliberately long description to verify complete readable content and natural wrapping on narrow screens. This fictional example is not learner activity.',
      state: 'STARTED',
      progressPercent: 27.125,
      access: 'AVAILABLE',
      action: { href: '#fixture-target', label: 'Continue example' },
    },
    {
      kind: 'course',
      loId: 'course:fixture-three',
      title: 'Example course three',
      state: 'COMPLETED',
      progressPercent: 100,
      access: 'LOCKED',
    },
    {
      kind: 'module',
      title: 'Example module',
      state: 'UNAVAILABLE',
      progressPercent: null,
      access: 'UNAVAILABLE',
    },
    {
      kind: 'milestone', title: 'Example milestone', progressPercent: null, access: 'LOCKED',
    },
    {
      kind: 'course', loId: 'course:fixture-six', title: 'Example course six', state: 'ENROLLED', progressPercent: 0,
    },
    {
      kind: 'course', loId: 'course:fixture-seven', title: 'Example course seven', state: 'STARTED', progressPercent: 55,
    },
    {
      kind: 'course', loId: 'course:fixture-eight', title: 'Example course eight', state: 'COMPLETED', progressPercent: 100,
    },
  ],
};
const root = document.getElementById('fixture');
document.getElementById('fixture-viewport').textContent = `Viewport: ${window.innerWidth} x ${window.innerHeight} CSS pixels`;
const cases = ['guided-timeline', 'compact-stepper'].flatMap((key) => (
  [1, 2, 4, 8].map((count) => ({
    label: `${key}: ${count} step${count === 1 ? '' : 's'}`, key, count, withSummary: true,
  }))
));
cases.push(
  { label: 'Compact stepper without summary', key: 'compact-stepper', count: 4 },
  { label: 'Missing presentation: fallback', count: 2 },
  { label: 'Unsupported roadmap: fallback', key: 'milestone-roadmap', count: 2 },
  { label: 'Empty path', key: 'compact-stepper', count: 0 },
  {
    label: 'Unavailable action: error state', key: 'compact-stepper', count: 1, invalid: true,
  },
);

cases.forEach((example) => {
  const section = document.createElement('section');
  section.className = 'fixture-case';
  const heading = document.createElement('h2');
  heading.textContent = example.label;
  const records = data.steps.slice(0, example.count).map((item) => ({ ...item }));
  if (example.invalid) records[0].access = 'LOCKED';
  if (example.withSummary) records.unshift({ ...data.summary });
  const block = rawBlock('learning-path', records, document);
  if (records.length && !example.invalid) {
    const rowIndex = example.withSummary ? 2 : 1;
    const list = document.createElement('ul');
    const item = document.createElement('li');
    item.textContent = 'Example prerequisite supplied by the fixture';
    list.append(item);
    block.children[rowIndex].children[2].append(list);
  }
  section.append(heading, block);
  root.append(section);
  decorateLearningPath(block, { presentation: example.key });
});
