/* global globalThis */
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { createDocument, rawBlock } from './helpers/learning-dom.js';
import {
  ADAPTIVE_CAPABILITIES, bindAdaptiveHandoff, getAdaptivePresentation,
} from '../scripts/adaptive-presentation.js';
import requestGuideStream from '../scripts/guide-stream.js';
import decorateContinue from '../blocks/continue-learning/continue-learning.js';
import decorateRecommended from '../blocks/recommended-learning/recommended-learning.js';
import decoratePath from '../blocks/learning-path/learning-path.js';

let original;
beforeEach(() => {
  original = {
    window: globalThis.window,
    document: globalThis.document,
    sessionStorage: globalThis.sessionStorage,
  };
  const doc = createDocument();
  globalThis.document = doc;
  globalThis.window = { location: new URL('http://localhost:3000/for-you') };
  globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
});
afterEach(() => { Object.assign(globalThis, original); });

const course = (index, format = 'VILT') => ({
  kind: 'course',
  loId: `course:example-${index}`,
  title: `Course ${index}`,
  deliveryFormat: format,
});
const started = (index) => ({
  ...course(index), state: 'STARTED', progressPercent: 23.125,
});
const pathStep = {
  kind: 'course', loId: 'course:example-path', title: 'Path step', state: 'ENROLLED', progressPercent: 0,
};
const decision = (block, presentation) => ({ block, version: 1, presentation });

test('node-bound handoffs dispatch all three existing renderers without changing records', () => {
  const examples = [
    ['continue-learning', [started(1), started(2)], 'resume-list', decorateContinue, 'continueLearningPresentation'],
    ['continue-learning', [started(1)], 'resume-hero', decorateContinue, 'continueLearningPresentation'],
    ['recommended-learning', [course(1), course(2, 'On-Demand')], 'format-shelves', decorateRecommended, 'recommendedLearningPresentation'],
    ['learning-path', [pathStep], 'compact-stepper', decoratePath, 'learningPathPresentation'],
  ];
  examples.forEach(([name, records, presentation, decorate, dataset]) => {
    const block = rawBlock(name, records);
    bindAdaptiveHandoff(block, name, decision(name, presentation));
    decorate(block);
    assert.equal(block.dataset[dataset], presentation);
    assert.deepEqual(
      block.querySelectorAll('[data-learning-item]').map((item) => item.dataset.loId),
      records.map((item) => item.loId),
    );
    const other = rawBlock(name, records);
    assert.equal(getAdaptivePresentation(other, name), undefined);
  });
});

test('malformed, cross-block and stale metadata fall back without removing content', () => {
  [
    null, {}, decision('learning-path', 'resume-list'),
    decision('continue-learning', 'compact-stepper'), { ...decision('continue-learning', 'resume-list'), extra: true },
  ].forEach((metadata) => {
    const block = rawBlock('continue-learning', [started(1)]);
    bindAdaptiveHandoff(block, 'continue-learning', decision('continue-learning', 'resume-list'));
    bindAdaptiveHandoff(block, 'continue-learning', metadata);
    decorateContinue(block);
    assert.equal(block.dataset.continueLearningPresentation, 'progress-grid');
    assert.equal(block.querySelectorAll('[data-learning-item]').length, 1);
  });
});

function response(events) {
  return {
    ok: true,
    body: new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode(events.map((event) => JSON.stringify(event)).join('\n')));
        controller.close();
      },
    }),
  };
}
const item = (index, block, adaptivePresentation) => ({
  type: 'section',
  index,
  block,
  html: '<div></div>',
  ...(adaptivePresentation === undefined ? {} : { adaptivePresentation }),
});

test('stream negotiates capabilities and keeps section-local metadata in selected order', async () => {
  const events = [
    item(0, 'personalized-hero-carousel'),
    item(1, 'learning-path', decision('learning-path', 'compact-stepper')),
    item(2, 'continue-learning', decision('continue-learning', 'resume-list')),
    item(3, 'recommended-learning', decision('learning-path', 'compact-stepper')),
    { type: 'done', role: 'developer', demoOnly: true },
  ];
  const received = [];
  let sent;
  await requestGuideStream('DEMO_USER_012', {
    adaptiveLearning: true,
    fetchImpl: async (url, options) => {
      sent = JSON.parse(options.body);
      return response(events);
    },
    onSection: (event) => received.push(event),
  });
  assert.deepEqual(sent.capabilities, ADAPTIVE_CAPABILITIES);
  const blocks = received.map((event) => event.block);
  assert.deepEqual(blocks, events.slice(0, 4).map((event) => event.block));
  assert.equal(received[1].adaptivePresentation.presentation, 'compact-stepper');
  assert.equal(received[2].adaptivePresentation.presentation, 'resume-list');
  assert.equal(received[3].adaptivePresentation, null);
});

test('stream preserves collection presentation handoffs', async () => {
  const events = [
    item(0, 'personalized-hero-carousel'),
    item(1, 'recommended-learnings', decision('recommended-learnings', 'featured-shelf')),
    item(2, 'personalized-learning-paths', decision('personalized-learning-paths', 'status-grouped')),
    { type: 'done', role: 'developer', demoOnly: true },
  ];
  const received = [];
  await requestGuideStream('DEMO_USER_012', {
    adaptiveLearning: true,
    fetchImpl: async () => response(events),
    onSection: (event) => received.push(event),
  });
  assert.equal(received[1].adaptivePresentation.presentation, 'featured-shelf');
  assert.equal(received[2].adaptivePresentation.presentation, 'status-grouped');
});

test('interrupted adaptive stream is not reported as complete', async () => {
  await assert.rejects(requestGuideStream('DEMO_USER_012', {
    adaptiveLearning: true,
    fetchImpl: async () => response([
      item(0, 'personalized-hero-carousel'),
      item(1, 'learning-path', decision('learning-path', 'compact-stepper')),
    ]),
    onSection() {},
  }), /ended before generation completed/);
});

test('decision diagnostics accept only validated selected and omitted sections', async () => {
  const decisions = [
    {
      block: 'continue-learning', status: 'selected', presentation: 'resume-list', selectedCount: 2, fallbackApplied: false,
    },
    {
      block: 'learning-path', status: 'omitted', presentation: null, selectedCount: 0, fallbackApplied: false,
    },
  ];
  const events = [
    item(0, 'personalized-hero-carousel'),
    item(1, 'continue-learning', decision('continue-learning', 'resume-list')),
    {
      type: 'done', role: 'developer', demoOnly: true, decisions,
    },
  ];
  let received;
  await requestGuideStream('DEMO_USER_012_1', {
    adaptiveLearning: true,
    fetchImpl: async () => response(events),
    onSection() {},
    onDecisionSummary: (value) => { received = value; },
  });
  assert.deepEqual(received, decisions);
  const invalid = structuredClone(events);
  invalid.at(-1).decisions[0].status = 'omitted';
  await assert.rejects(requestGuideStream('DEMO_USER_012_1', {
    fetchImpl: async () => response(invalid),
    onSection() {},
  }), /invalid content/);
  invalid.at(-1).decisions[0] = { ...decisions[0], presentation: 'progress-grid' };
  await assert.rejects(requestGuideStream('DEMO_USER_012_1', {
    adaptiveLearning: true,
    fetchImpl: async () => response(invalid),
    onSection() {},
  }), /invalid content/);
});
