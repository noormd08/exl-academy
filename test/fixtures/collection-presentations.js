import decorate from '../../scripts/learning-collections.js';
import { bindAdaptiveHandoff } from '../../scripts/adaptive-presentation.js';
import {
  COLLECTION_HEADINGS, COLLECTION_NOTICES, COLLECTION_LABELS,
} from '../../scripts/default-blocks.js';

const courses = Array.from({ length: 4 }, (_, index) => ({
  kind: 'course',
  loId: `course:fixture-${index + 1}`,
  title: `Example course ${index + 1}`,
  durationMinutes: 45 + index * 15,
  deliveryFormat: index % 2 ? 'VILT' : 'On-Demand',
  description: 'A fictional course description for testing presentation.',
}));
const paths = Array.from({ length: 5 }, (_, index) => ({
  kind: 'learningProgram',
  loId: `learningProgram:fixture-${index + 1}`,
  title: `Example learning path ${index + 1}`,
  durationMinutes: 600 + index * 120,
  state: index === 0 ? 'STARTED' : 'ENROLLED',
  progressPercent: index === 0 ? 40 : 0,
}));
const examples = [
  ['recommended-learnings', 'mixed-shelf', courses],
  ['recommended-learnings', 'featured-shelf', courses],
  ['recommended-learnings', 'role-shelf', courses],
  ['recommended-learnings', 'single-recommendation', courses.slice(0, 1)],
  ['personalized-learning-paths', 'status-grouped', paths.slice(0, 4)],
  ['personalized-learning-paths', 'continue-path-hero', paths.slice(0, 3)],
  ['personalized-learning-paths', 'path-list', paths],
  ['personalized-learning-paths', 'single-path', paths.slice(1, 2)],
  ['personalized-learning-paths', 'title-led-tiles', paths.slice(0, 4)],
];
const node = (tag, text) => {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  return element;
};

examples.forEach(([name, presentation, items]) => {
  const section = node('section');
  section.className = 'fixture-case';
  const block = node('div');
  block.className = name;
  const intro = node('div');
  const header = node('div');
  header.append(node('h2', COLLECTION_HEADINGS[name]), node('p', COLLECTION_NOTICES[name]));
  intro.append(header);
  block.append(intro);
  items.forEach((item) => {
    const row = node('div');
    const body = node('div');
    body.append(node('h3', item.title));
    if (item.description) body.append(node('p', item.description));
    const facts = node('div');
    Object.entries(COLLECTION_LABELS).forEach(([field, label]) => {
      if (!Object.hasOwn(item, field)) return;
      const paragraph = node('p');
      paragraph.append(node('strong', `${label}:`), ` ${item[field]}`);
      facts.append(paragraph);
    });
    row.append(body, facts, node('div'));
    block.append(row);
  });
  section.append(node('h2', presentation), block);
  document.getElementById('fixture-target').append(section);
  bindAdaptiveHandoff(block, name, { block: name, version: 1, presentation });
  decorate(block);
});
