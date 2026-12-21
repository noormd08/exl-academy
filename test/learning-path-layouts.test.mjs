import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import decorate, { decorateLearningPath } from '../blocks/learning-path/learning-path.js';
import { createDocument, rawBlock, snapshot } from './helpers/learning-dom.js';

const summary = {
  kind: 'summary',
  loId: 'learningProgram:fixture-path',
  title: 'Program summary',
  description: 'Supplied fictional program description.',
  state: 'STARTED',
  progressPercent: '41.625',
};
const steps = [
  {
    kind: 'course',
    loId: 'course:fixture-one',
    title: 'First simulated course',
    state: 'ENROLLED',
    progressPercent: 0,
    access: 'AVAILABLE',
    action: { href: '#first', label: 'View demo course' },
  },
  {
    kind: 'course',
    loId: 'course:fixture-two',
    title: 'Second course',
    description: 'A complete fictional description with details about the learning step.',
    state: 'STARTED',
    progressPercent: '27.125',
    access: 'AVAILABLE',
    action: { href: '#second', label: 'Continue course' },
  },
  {
    kind: 'course',
    loId: 'course:fixture-three',
    title: 'Third course',
    state: 'COMPLETED',
    progressPercent: 100,
    access: 'LOCKED',
  },
  {
    kind: 'module',
    title: 'Fourth module',
    state: 'UNAVAILABLE',
    progressPercent: null,
    access: 'UNAVAILABLE',
  },
  {
    kind: 'milestone', title: 'Fifth milestone', access: 'LOCKED', progressPercent: null,
  },
];

function fixture(presentation, records = [summary, ...steps], addPrerequisite = false) {
  const doc = createDocument();
  const block = rawBlock('learning-path', records, doc);
  if (addPrerequisite) {
    const list = doc.createElement('ul');
    const item = doc.createElement('li');
    item.textContent = 'Supplied mock prerequisite';
    list.append(item);
    block.children[2].children[2].append(list);
  }
  decorateLearningPath(block, { presentation });
  return block;
}

['guided-timeline', 'compact-stepper'].forEach((layout) => {
  test(`${layout} retains all path steps, their order and supplied facts`, () => {
    const block = fixture(layout, [summary, ...steps], true);
    const list = block.querySelector('ol');
    const articles = list.querySelectorAll('[data-learning-item]');
    assert.equal(block.dataset.learningPathPresentation, layout);
    assert.equal(block.querySelectorAll('.learning-path-summary').length, 1);
    assert.deepEqual(
      articles.map((item) => item.querySelector('h3').textContent),
      steps.map((item) => item.title),
    );
    assert.deepEqual(
      articles.map((item) => item.dataset.stepKind),
      steps.map((item) => item.kind),
    );
    assert.deepEqual(
      block.querySelectorAll('progress').map((progress) => progress.getAttribute('value')),
      ['41.625', '0', '27.125', '100'],
    );
    assert.equal(list.querySelectorAll('progress').length, 3);
    assert.equal(list.querySelectorAll('.learning-unavailable').length, 2);
    assert.match(block.textContent, /Enrolled \(not started\)/);
    assert.match(block.textContent, /In progress/);
    assert.match(block.textContent, /Completed/);
    assert.match(block.textContent, /Unavailable/);
    assert.match(block.textContent, /Available/);
    assert.match(block.textContent, /Locked/);
    assert.match(block.textContent, /Supplied mock prerequisite/);
    assert.match(block.textContent, /complete fictional description/);
    assert.match(block.textContent, /Supplied fictional program description/);
    assert.deepEqual(
      list.querySelectorAll('a').map((link) => link.getAttribute('href')),
      ['#first', '#second'],
    );
    assert.equal(list.querySelectorAll('a')[0].textContent, 'View demo course');
    assert.equal(list.querySelectorAll('a')[0].getAttribute('aria-label'), 'View demo course: First simulated course');
    assert.equal(list.getAttribute('aria-label'), 'Learning path steps');
    assert.equal(list.getAttribute('tabindex'), '0');
  });

  test(`${layout} preserves optional summary and step cardinality`, () => {
    [1, 2, 4, 5].forEach((count) => {
      [true, false].forEach((withSummary) => {
        const selected = steps.slice(0, count);
        const block = fixture(layout, [...(withSummary ? [summary] : []), ...selected]);
        assert.equal(block.querySelectorAll('.learning-path-summary').length, withSummary ? 1 : 0);
        assert.deepEqual(
          block.querySelector('ol').querySelectorAll('h3').map((heading) => heading.textContent),
          selected.map((step) => step.title),
        );
      });
    });
  });
});

test('default, invalid and unsupported presentations preserve the guided timeline and records', () => {
  [undefined, null, '', 'milestone-roadmap', 'resume-list', {}, { key: 'compact-stepper' }].forEach((key) => {
    const block = fixture(key);
    assert.equal(block.dataset.learningPathPresentation, 'guided-timeline');
    assert.deepEqual(
      block.querySelector('ol').querySelectorAll('h3').map((heading) => heading.textContent),
      steps.map((step) => step.title),
    );
  });
  const block = rawBlock('learning-path', [summary, ...steps]);
  decorate(block);
  const before = snapshot(block);
  decorateLearningPath(block, { presentation: 'compact-stepper' });
  assert.deepEqual(snapshot(block), before);
});

test('empty paths stay hidden and invalid paths remain explicit errors', () => {
  const warning = mock.method(console, 'warn', () => {});
  try {
    ['guided-timeline', 'compact-stepper'].forEach((layout) => {
      [[], [summary]].forEach((items) => {
        const block = fixture(layout, items);
        assert.equal(block.dataset.learningState, 'empty');
        assert.equal(block.hidden, true);
      });
      [
        { ...steps[0], state: 'STARTED', progressPercent: 0 },
        { ...steps[0], state: 'COMPLETED', progressPercent: 99 },
        {
          ...steps[0], state: 'UNAVAILABLE', progressPercent: null, access: 'AVAILABLE',
        },
        { ...steps[0], access: 'LOCKED' },
        { ...steps[0], access: 'UNAVAILABLE' },
        { ...steps[4], loId: 'course:invented-milestone' },
      ].forEach((item) => {
        const block = fixture(layout, [item]);
        assert.equal(block.dataset.learningState, 'invalid');
        assert.ok(block.querySelector('[role="alert"]'));
        assert.equal(block.querySelectorAll('[data-learning-item]').length, 0);
      });
    });
  } finally {
    warning.mock.restore();
  }
});
