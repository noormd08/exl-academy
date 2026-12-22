import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import decorate, {
  decorateRecommendedLearning,
} from '../blocks/recommended-learning/recommended-learning.js';
import { rawBlock, snapshot } from './helpers/learning-dom.js';

const items = [
  {
    kind: 'course',
    loId: 'course:fixture-one',
    title: 'First course',
    description: 'First supplied description.',
    category: 'Technology',
    difficulty: 'Intermediate',
    durationMinutes: 45,
    skills: ['Analysis', 'Design'],
    deliveryFormat: 'On-Demand',
    reason: 'Source-provided context.',
    image: { src: '/icons/nav-my-learning.svg', alt: 'Learning illustration' },
    action: { href: '#first', label: 'View course' },
  },
  {
    kind: 'learningProgram',
    loId: 'learningProgram:fixture-two',
    title: 'Second program',
    deliveryFormat: 'On-Demand',
  },
  {
    kind: 'course',
    loId: 'course:fixture-three',
    title: 'Third course',
    deliveryFormat: 'VILT',
    action: { href: '#third', label: 'Explore' },
  },
  {
    kind: 'course',
    loId: 'course:fixture-four',
    title: 'Fourth course',
    deliveryFormat: 'On-Demand',
  },
  { kind: 'course', loId: 'course:fixture-five', title: 'Fifth course' },
  { kind: 'course', loId: 'course:fixture-six', title: 'Sixth course' },
  {
    kind: 'course',
    loId: 'course:fixture-seven',
    title: 'Seventh course',
    deliveryFormat: 'VILT',
  },
];

function fixture(presentation, records = items) {
  const block = rawBlock('recommended-learning', records);
  decorateRecommendedLearning(block, { presentation });
  return block;
}

['discovery-grid', 'featured-discovery', 'format-shelves', 'compact-list'].forEach((layout) => {
  test(`${layout} retains supplied records, facts, content types and safe actions in order`, () => {
    const block = fixture(layout);
    assert.equal(block.dataset.recommendedLearningPresentation, layout);
    assert.deepEqual(
      block.querySelectorAll('[data-learning-item]').map((item) => item.dataset.loId),
      items.map((item) => item.loId),
    );
    assert.equal(block.querySelectorAll('[data-learning-item]').length, items.length);
    assert.match(block.textContent, /Learning program/);
    assert.match(block.textContent, /First supplied description/);
    assert.match(block.textContent, /Recommendation context: Source-provided context/);
    assert.match(block.textContent, /Analysis/);
    assert.match(block.textContent, /45 min/);
    assert.equal(block.querySelectorAll('progress').length, 0);
    assert.equal(block.querySelectorAll('img').length, 1);
    assert.equal(block.querySelector('img').getAttribute('alt'), 'Learning illustration');
    assert.deepEqual(block.querySelectorAll('a').map((link) => link.getAttribute('href')), ['#first', '#third']);
    assert.equal(block.querySelector('a').getAttribute('aria-label'), 'View course: First course');
  });
});

test('format shelves group consecutive formats without sorting and preserve missing values', () => {
  const block = fixture('format-shelves');
  const shelves = block.querySelectorAll('.recommended-learning-shelf');
  assert.deepEqual(
    shelves.map((shelf) => shelf.querySelector('h3').textContent),
    ['On-Demand', 'VILT', 'On-Demand', 'Format unavailable', 'VILT'],
  );
  assert.deepEqual(shelves.map((shelf) => shelf.querySelectorAll('[data-learning-item]')
    .map((item) => item.dataset.loId)), [
    ['course:fixture-one', 'learningProgram:fixture-two'],
    ['course:fixture-three'],
    ['course:fixture-four'],
    ['course:fixture-five', 'course:fixture-six'],
    ['course:fixture-seven'],
  ]);
  assert.deepEqual(shelves.map((shelf) => shelf.className.split(' ').at(-1)), [
    'recommended-learning-shelf-span-2', 'recommended-learning-shelf-span-1',
    'recommended-learning-shelf-span-1', 'recommended-learning-shelf-span-2',
    'recommended-learning-shelf-span-1',
  ]);
  assert.equal(block.querySelectorAll('h4').length, items.length);
});

test('shelf item headings retain authoring instrumentation', () => {
  const block = rawBlock('recommended-learning', items);
  block.children[1].querySelector('h3').setAttribute('data-aue-prop', 'content_title');
  decorateRecommendedLearning(block, { presentation: 'format-shelves' });
  assert.equal(block.querySelector('h4').getAttribute('data-aue-prop'), 'content_title');
});

test('format shelves accept each supported source format', () => {
  const records = ['On-Demand', 'VILT', 'Instructor-Led', 'Blended'].map((format, index) => ({
    ...items[0], loId: `course:format-${index}`, deliveryFormat: format,
  }));
  const block = fixture('format-shelves', records);
  assert.deepEqual(block.querySelectorAll('.recommended-learning-shelf-heading')
    .map((heading) => heading.textContent), records.map((record) => record.deliveryFormat));
});

test('single-format runs share the responsive shelf grid without changing order', () => {
  const records = ['VILT', 'Blended', 'On-Demand'].map((format, index) => ({
    ...items[2], loId: `course:shelf-${index}`, deliveryFormat: format,
  }));
  const block = fixture('format-shelves', records);
  const shelves = block.querySelectorAll('.recommended-learning-shelf');
  assert.deepEqual(
    shelves.map((shelf) => shelf.querySelector('h3').textContent),
    ['VILT', 'Blended', 'On-Demand'],
  );
  assert.ok(shelves.every((shelf) => shelf.classList.contains('recommended-learning-shelf-span-1')));
  assert.deepEqual(
    block.querySelectorAll('[data-learning-item]').map((item) => item.dataset.loId),
    records.map((item) => item.loId),
  );
});

test('featured discovery highlights only the first selected item', () => {
  const block = fixture('featured-discovery');
  const featured = block.querySelectorAll('.recommended-learning-featured');
  assert.equal(featured.length, 1);
  assert.equal(featured[0].querySelector('[data-learning-item]').dataset.loId, items[0].loId);
});

test('compact list keeps optional fields absent rather than inventing content', () => {
  const block = fixture('compact-list', [items[1]]);
  assert.ok(block.querySelector('.recommended-learning-layout-compact-list'));
  assert.equal(block.querySelectorAll('img,a,.learning-reason,.learning-tags,.learning-description').length, 0);
  assert.equal(block.querySelector('[data-learning-item]').dataset.loId, items[1].loId);
});

test('missing, unsupported or unsuitable presentation falls back without changing selected items', () => {
  [undefined, null, '', 'featured-progress', {}, 'DISCOVERY-GRID'].forEach((key) => {
    const block = fixture(key);
    assert.equal(block.dataset.recommendedLearningPresentation, 'discovery-grid');
    assert.equal(block.querySelectorAll('[data-learning-item]').length, items.length);
  });
  [
    ['featured-discovery', [items[0]]],
    ['format-shelves', [items[0], items[1], items[4]]],
    ['format-shelves', [items[4], items[5]]],
  ].forEach(([key, records]) => {
    const block = fixture(key, records);
    assert.equal(block.dataset.recommendedLearningPresentation, 'discovery-grid');
    assert.deepEqual(
      block.querySelectorAll('[data-learning-item]').map((item) => item.dataset.loId),
      records.map((item) => item.loId),
    );
  });
});

test('empty data remains hidden and invalid sources remain errors in every layout', () => {
  const warning = mock.method(console, 'warn', () => {});
  try {
    ['discovery-grid', 'featured-discovery', 'format-shelves', 'compact-list'].forEach((key) => {
      const empty = fixture(key, []);
      assert.equal(empty.dataset.learningState, 'empty');
      assert.equal(empty.hidden, true);
      [
        { ...items[0], kind: 'cohort' },
        { ...items[0], loId: 'learningProgram:wrong-kind' },
        { ...items[0], deliveryFormat: 'guessed' },
        { ...items[0], image: { src: 'https://external.invalid/image.png', alt: 'Bad image' } },
        { ...items[0], action: { href: 'https://external.invalid/', label: 'Bad link' } },
      ].forEach((item) => {
        const block = fixture(key, [item, items[2]]);
        assert.equal(block.dataset.learningState, 'invalid');
        assert.ok(block.querySelector('[role="alert"]'));
        assert.equal(block.querySelectorAll('[data-learning-item]').length, 0);
      });
    });
  } finally {
    warning.mock.restore();
  }
});

test('decorator is idempotent and introduces no new controls or listeners', () => {
  const block = rawBlock('recommended-learning', items);
  decorate(block);
  const before = snapshot(block);
  decorateRecommendedLearning(block, { presentation: 'compact-list' });
  assert.deepEqual(snapshot(block), before);
  assert.equal(block.querySelectorAll('button').length, 0);
  assert.ok(block.querySelectorAll('a').every((link) => link.listeners.size === 0));
});
