import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import decorate, {
  decorateContinueLearning, dispose,
} from '../blocks/continue-learning/continue-learning.js';
import { createDocument, rawBlock, snapshot } from './helpers/learning-dom.js';

const courses = [
  {
    loId: 'course:fixture-one',
    title: 'First course',
    description: 'First course description.',
    category: 'Technology',
    state: 'STARTED',
    progressPercent: '40.125',
    image: { src: '/icons/nav-my-learning.svg', alt: 'Course illustration' },
    action: { href: '#fixture', label: 'Resume' },
  },
  {
    loId: 'course:fixture-two',
    title: 'Second course',
    category: 'Business',
    state: 'STARTED',
    progressPercent: '2.75',
  },
  {
    loId: 'course:fixture-three',
    title: 'Third course',
    description: 'A longer supplied course description.',
    category: 'Business',
    state: 'STARTED',
    progressPercent: '99.9',
    action: { href: '#third', label: 'Continue' },
  },
];

function fixture(presentation, items = courses) {
  const block = rawBlock('continue-learning', items);
  decorateContinueLearning(block, { presentation });
  return block;
}

function visibleItems(block) {
  return block.querySelector('.learning-grid').children.filter((item) => !item.hidden);
}

['progress-grid', 'resume-list', 'featured-progress'].forEach((layout) => {
  test(`${layout} preserves all course records, exact progress and supplied actions`, () => {
    const block = fixture(layout);
    assert.equal(block.dataset.continueLearningPresentation, layout);
    assert.deepEqual(
      block.querySelectorAll('[data-learning-item]').map((item) => item.dataset.loId),
      courses.map((item) => item.loId),
    );
    assert.deepEqual(
      block.querySelectorAll('progress').map((item) => item.getAttribute('value')),
      courses.map((item) => item.progressPercent),
    );
    assert.deepEqual(
      block.querySelectorAll('progress').map((item) => item.getAttribute('aria-label')),
      courses.map((item) => `Learning progress for ${item.title}`),
    );
    assert.equal(block.querySelectorAll('.learning-chip-started').length, courses.length);
    assert.deepEqual(block.querySelectorAll('a').map((link) => link.getAttribute('href')), ['#fixture', '#third']);
    assert.equal(block.querySelectorAll('img').length, 1);
    assert.equal(block.querySelector('img').getAttribute('alt'), 'Course illustration');
    assert.equal(block.querySelectorAll('.learning-description').length, 2);
    if (layout !== 'progress-grid') assert.equal(block.querySelectorAll('details').length, 0);
    if (layout === 'featured-progress' || layout === 'resume-list') {
      assert.equal(block.querySelector('.continue-learning-featured').querySelector('h3').textContent, courses[0].title);
    }
    dispose(block);
  });

  test(`${layout} filters in source order, announces results and restores the collection`, () => {
    const block = fixture(layout);
    const buttons = block.querySelectorAll('button');
    const status = block.querySelector('[role="status"]');
    assert.deepEqual(buttons.map((button) => button.textContent), ['All', 'Technology', 'Business']);
    buttons[2].dispatch('click');
    assert.deepEqual(
      visibleItems(block).map((item) => item.querySelector('article').dataset.loId),
      courses.slice(1).map((item) => item.loId),
    );
    assert.equal(status.textContent, '2 courses shown.');
    assert.equal(buttons[2].getAttribute('aria-pressed'), 'true');
    if (layout === 'featured-progress' || layout === 'resume-list') {
      assert.equal(block.querySelector('.continue-learning-featured').querySelector('h3').textContent, courses[1].title);
    }
    buttons[0].dispatch('click');
    assert.deepEqual(
      visibleItems(block).map((item) => item.querySelector('article').dataset.loId),
      courses.map((item) => item.loId),
    );
    assert.equal(status.textContent, '3 courses shown.');
    assert.equal(status.getAttribute('aria-live'), 'polite');
    if (layout === 'resume-list') {
      assert.equal(block.querySelector('.continue-learning-featured').querySelector('h3').textContent, courses[0].title);
    }
    dispose(block);
    assert.ok(buttons.every((button) => button.listeners.size === 0));
    buttons[2].dispatch('click');
    assert.equal(visibleItems(block).length, courses.length);
  });
});

test('missing, unsupported and incompatible presentation keys use the original grid', () => {
  [undefined, null, '', 'wide-pair', {}, 'FEATURED-PROGRESS'].forEach((key) => {
    const block = fixture(key);
    assert.equal(block.dataset.continueLearningPresentation, 'progress-grid');
    assert.equal(block.querySelectorAll('[data-learning-item]').length, courses.length);
    dispose(block);
  });
  const one = fixture('featured-progress', [courses[0]]);
  assert.equal(one.dataset.continueLearningPresentation, 'progress-grid');
  assert.equal(one.querySelectorAll('.continue-learning-featured').length, 0);
  dispose(one);
});

test('resume hero presents exactly one started course without changing its progress or action', () => {
  const block = fixture('resume-hero', [courses[0]]);
  assert.equal(block.dataset.continueLearningPresentation, 'resume-hero');
  assert.equal(block.querySelector('progress').getAttribute('value'), courses[0].progressPercent);
  assert.equal(block.querySelector('a').getAttribute('href'), courses[0].action.href);
  assert.equal(block.querySelector('img').getAttribute('alt'), courses[0].image.alt);
  dispose(block);
  const multiple = fixture('resume-hero');
  assert.equal(multiple.dataset.continueLearningPresentation, 'progress-grid');
  assert.equal(multiple.querySelectorAll('[data-learning-item]').length, courses.length);
  dispose(multiple);
});

test('scrolling row retains all courses and provides working disposable navigation', () => {
  const doc = createDocument();
  const callbacks = new Map();
  doc.defaultView = {
    matchMedia: () => ({ matches: true }),
    addEventListener: (name, callback) => callbacks.set(name, callback),
    removeEventListener: (name) => callbacks.delete(name),
  };
  const items = Array.from({ length: 6 }, (_, index) => ({
    ...courses[index % courses.length], loId: `course:scroll-${index}`,
  }));
  const block = rawBlock('continue-learning', items, doc);
  decorateContinueLearning(block, { presentation: 'scrolling-row' });
  assert.equal(block.dataset.continueLearningPresentation, 'scrolling-row');
  assert.equal(block.querySelectorAll('[data-learning-item]').length, 6);
  const list = block.querySelector('.learning-grid');
  list.clientWidth = 300;
  list.scrollWidth = 900;
  list.scrollLeft = 0;
  let movement;
  list.scrollBy = (value) => { movement = value; };
  callbacks.get('resize')();
  const [previous, next] = block.querySelectorAll('.continue-learning-navigation')[0].querySelectorAll('button');
  assert.equal(previous.getAttribute('aria-disabled'), 'true');
  next.dispatch('click');
  assert.deepEqual(movement, { left: 300, behavior: 'instant' });
  dispose(block);
  assert.equal(callbacks.size, 0);
  assert.equal(next.listeners.size, 0);
  const incompatible = fixture('scrolling-row');
  assert.equal(incompatible.dataset.continueLearningPresentation, 'progress-grid');
  dispose(incompatible);
});

test('empty and invalid input keep existing empty and error behavior', () => {
  const empty = fixture('resume-list', []);
  assert.equal(empty.dataset.learningState, 'empty');
  assert.equal(empty.hidden, true);
  const warning = mock.method(console, 'warn', () => {});
  try {
    [
      { ...courses[0], state: 'ENROLLED', progressPercent: 0 },
      { ...courses[0], state: 'COMPLETED', progressPercent: 100 },
      { ...courses[0], progressPercent: 'Infinity' },
      { ...courses[0], progressPercent: 0 },
      { ...courses[0], progressPercent: 100 },
      { ...courses[0], loId: 'learningProgram:not-a-course' },
    ].forEach((item) => {
      const block = fixture('resume-list', [item]);
      assert.equal(block.dataset.learningState, 'invalid');
      assert.ok(block.querySelector('[role="alert"]'));
      assert.equal(block.querySelectorAll('[data-learning-item]').length, 0);
    });
  } finally {
    warning.mock.restore();
  }
});

test('default decoration remains idempotent and disposed blocks cannot affect replacements', () => {
  const original = rawBlock('continue-learning', courses);
  decorate(original);
  const before = snapshot(original);
  decorateContinueLearning(original, { presentation: 'resume-list' });
  assert.deepEqual(snapshot(original), before);
  const oldButtons = original.querySelectorAll('button');
  dispose(original);
  const replacement = fixture('resume-list');
  oldButtons[2].dispatch('click');
  assert.equal(visibleItems(replacement).length, courses.length);
  assert.ok(oldButtons.every((button) => button.listeners.size === 0));
  dispose(replacement);
});
