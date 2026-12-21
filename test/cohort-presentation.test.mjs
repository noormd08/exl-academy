/* global globalThis */
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { createDocument } from './helpers/learning-dom.js';
import {
  bindCohortHandoff, getCohortHandoff, createCohortFallbackSection,
} from '../scripts/cohort-presentation.js';
import requestGuideStream from '../scripts/guide-stream.js';
import initMockLearnerPage from '../scripts/mock-learner-page.js';
import decorateCohorts from '../blocks/suggested-cohorts/suggested-cohorts.js';

const candidates = () => Array.from({ length: 8 }, (_, index) => ({
  id: String(168935 + index),
  title: `Test cohort ${index + 1}`,
  description: 'Isolated synthetic transport test record.',
  category: index % 2 ? 'AEM' : 'Analytics',
  duration: '4 weeks',
  status: 'UPCOMING',
}));
const snapshot = () => ({
  type: 'cohort-candidates', version: 1, block: 'suggested-cohorts', items: candidates(),
});
const section = (index, block) => ({
  type: 'section', index, block, html: '<div></div>',
});
const hero = () => section(0, 'personalized-hero-carousel');
const decision = () => ({
  block: 'suggested-cohorts',
  version: 1,
  presentation: 'wide-pair',
  selectedCohortIds: [candidates()[3].id, candidates()[0].id],
});
const completion = () => ({ type: 'done', role: 'developer', demoOnly: true });

let original;
beforeEach(() => {
  original = {
    window: globalThis.window,
    document: globalThis.document,
    sessionStorage: globalThis.sessionStorage,
  };
  const doc = createDocument();
  const create = doc.createElement;
  doc.createElement = (tag) => {
    const node = create(tag);
    node.contains = (child) => child === node || node.querySelectorAll('*').includes(child);
    return node;
  };
  const view = {
    location: new URL('http://localhost:3000/for-you?mockLearnerPage=1&guideStream=1&learner=DEMO_USER_012'),
    matchMedia: () => ({ matches: true }),
    addEventListener() {},
    removeEventListener() {},
  };
  doc.defaultView = view;
  globalThis.document = doc;
  globalThis.window = view;
  globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
});
afterEach(() => { Object.assign(globalThis, original); });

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

test('buffered and streaming clients preserve the snapshot, selected order and sidecar', async () => {
  await Promise.all([true, false].map(async (stream) => {
    const received = [];
    let sent;
    const result = await requestGuideStream('DEMO_USER_012', {
      stream,
      adaptiveCohorts: true,
      fetchImpl: async (url, options) => {
        sent = JSON.parse(options.body);
        return response([
          snapshot(), hero(),
          { ...section(1, 'suggested-cohorts'), cohortPresentation: decision() },
          completion(),
        ]);
      },
      onCohortCandidates: (items) => { items.pop(); },
      onSection: (event) => { received.push(event); },
    });
    assert.equal(sent.stream, stream);
    assert.deepEqual(sent.capabilities, ['suggestedCohortsPresentationV1']);
    assert.deepEqual(result.cohortCandidates, candidates());
    assert.deepEqual(received[1].cohortPresentation, decision());
    assert.equal(JSON.stringify(received).includes('{{candidate:'), false);
  }));
});

test('rejects invalid request identifiers before making a guide request', async () => {
  let fetched = false;
  await assert.rejects(requestGuideStream('DEMO_USER_012', {
    requestId: 'not-a-uuid&learner=other',
    onSection() {},
    fetchImpl: async () => { fetched = true; },
  }));
  assert.equal(fetched, false);
});

test('invalid sidecars are rejected without discarding the previously delivered snapshot', async () => {
  const invalid = [
    { ...decision(), version: 2 },
    { ...decision(), selectedCohortIds: ['999999', candidates()[0].id] },
    { ...decision(), selectedCohortIds: [candidates()[0].id, candidates()[0].id] },
    { ...decision(), rationale: 'Not accepted' },
    { ...decision(), selectedCohortIds: ['{{candidate:private}}', candidates()[0].id] },
  ];
  await Promise.all(invalid.map(async (cohortPresentation) => {
    let fallback;
    const received = [];
    await assert.rejects(requestGuideStream('DEMO_USER_012', {
      adaptiveCohorts: true,
      fetchImpl: async () => response([
        snapshot(), hero(), { ...section(1, 'suggested-cohorts'), cohortPresentation },
      ]),
      onCohortCandidates: (items) => { fallback = items; },
      onSection: (event) => { received.push(event); },
    }));
    assert.deepEqual(fallback, candidates());
    assert.deepEqual(received.map((event) => event.block), ['personalized-hero-carousel']);
  }));
});

test('missing, empty and unsupported presentation metadata preserve the selected section', async () => {
  await Promise.all([null, '', {}, { ...decision(), presentation: 'unknown' }].map(async (metadata) => {
    const received = [];
    await requestGuideStream('DEMO_USER_012', {
      adaptiveCohorts: true,
      fetchImpl: async () => response([
        snapshot(), hero(), { ...section(1, 'suggested-cohorts'), cohortPresentation: metadata },
        completion(),
      ]),
      onSection: (event) => { received.push(event); },
    });
    assert.equal(received[1].block, 'suggested-cohorts');
    assert.equal(received[1].cohortPresentation?.presentation ?? null, null);
  }));
});

test('a sidecar cannot attach to another block or arrive without its request snapshot', async () => {
  await Promise.all([
    [snapshot(), hero(), { ...section(1, 'learning-stats'), cohortPresentation: decision() }],
    [hero(), { ...section(1, 'suggested-cohorts'), cohortPresentation: decision() }],
    [hero(), snapshot()],
    [snapshot(), snapshot()],
    [{ ...snapshot(), block: 'learning-stats' }],
    [{ ...snapshot(), items: [{ ...candidates()[0], status: 'COMPLETED' }] }],
  ].map(async (events) => assert.rejects(requestGuideStream('DEMO_USER_012', {
    adaptiveCohorts: true, fetchImpl: async () => response(events), onSection: () => {},
  }))));
});

test('provider errors, timeout and interrupted streams retain delivered sections and candidates', async () => {
  await Promise.all([undefined, 'COPILOT_REQUEST_FAILED', 'OLLAMA_TIMEOUT'].map(async (code) => {
    const received = [];
    let fallback;
    const events = [snapshot(), hero(), section(1, 'learning-stats')];
    if (code) events.push({ type: 'error', code });
    await assert.rejects(requestGuideStream('DEMO_USER_012', {
      adaptiveCohorts: true,
      fetchImpl: async () => response(events),
      onCohortCandidates: (items) => { fallback = items; },
      onSection: (event) => { received.push(event); },
    }));
    assert.deepEqual(fallback, candidates());
    assert.equal(received.length, 2);
  }));
});

test('intentional cancellation reaches the guide stream without becoming a completed response', async () => {
  const controller = new AbortController();
  let started;
  const ready = new Promise((resolve) => { started = resolve; });
  let receivedSignal;
  const pending = requestGuideStream('DEMO_USER_012', {
    signal: controller.signal,
    adaptiveCohorts: true,
    onSection: () => assert.fail('A cancelled stream must not deliver a section.'),
    fetchImpl: async (url, options) => {
      receivedSignal = options.signal;
      return {
        ok: true,
        body: new ReadableStream({
          start(stream) {
            options.signal.addEventListener('abort', () => {
              stream.error(new DOMException('Cancelled', 'AbortError'));
            }, { once: true });
            started();
          },
        }),
      };
    },
  });
  await ready;
  controller.abort();
  await assert.rejects(pending, { name: 'AbortError' });
  assert.equal(receivedSignal, controller.signal);
});

test('a buffered HTTP failure processes validated recoverable events but still rejects', async () => {
  let fallback;
  const received = [];
  await assert.rejects(requestGuideStream('DEMO_USER_012', {
    stream: false,
    adaptiveCohorts: true,
    fetchImpl: async () => ({
      ok: false,
      status: 503,
      json: async () => ({ error: 'Unavailable', events: [snapshot(), hero()] }),
    }),
    onCohortCandidates: (items) => { fallback = items; },
    onSection: (event) => { received.push(event); },
  }));
  assert.deepEqual(fallback, candidates());
  assert.equal(received[0].block, 'personalized-hero-carousel');
});

test('the original decorator renders the selected cohort records and retains detached handoff data', () => {
  const selected = [candidates()[3], candidates()[0]];
  const sectionNode = createCohortFallbackSection(selected, document);
  const block = sectionNode.querySelector('.suggested-cohorts');
  const records = candidates();
  const metadata = decision();
  bindCohortHandoff(block, records, metadata);
  records.pop();
  metadata.selectedCohortIds.reverse();
  decorateCohorts(block);
  assert.equal(block.querySelectorAll('.suggested-cohorts-card').length, 2);
  assert.equal(block.querySelector('.suggested-cohorts-card-link').getAttribute('href'), `/cohort/${selected[0].id}`);
  const handoff = getCohortHandoff(block);
  assert.deepEqual(handoff.candidates, candidates());
  assert.deepEqual(handoff.presentation, decision());
  assert.deepEqual(handoff.selectedItems, selected);
  handoff.candidates.pop();
  assert.equal(getCohortHandoff(block).candidates.length, 8);
  assert.equal(block.hasAttribute('data-presentation'), false);
});

test('binding rejects a correct ID with altered source facts or reordered selected records', () => {
  const selected = [candidates()[0], candidates()[3]];
  const sectionNode = createCohortFallbackSection(selected, document);
  assert.throws(() => bindCohortHandoff(sectionNode.children[0], candidates(), decision()));
  const altered = createCohortFallbackSection([{ ...candidates()[0], title: 'Invented title' }], document);
  assert.throws(() => bindCohortHandoff(altered.children[0], candidates()));
});

test('binding respects the existing text reader normalization without changing the source snapshot', () => {
  const records = candidates().map((item) => ({ ...item, title: ` ${item.title} ` }));
  const sectionNode = createCohortFallbackSection(records, document);
  const handoff = getCohortHandoff(sectionNode.children[0]);
  assert.deepEqual(handoff.candidates, records);
  assert.equal(handoff.selectedItems[0].title, records[0].title.trim());
});

async function mount(requestStream, waitForReady = true) {
  const main = document.createElement('main');
  const controller = await initMockLearnerPage(main, {
    prepareAssets: async () => ({
      decorate: async (staging) => {
        staging.querySelectorAll('.suggested-cohorts').forEach(decorateCohorts);
      },
      dispose() {},
    }),
    parseSection: (event, doc) => {
      if (event.block === 'suggested-cohorts') {
        return createCohortFallbackSection([candidates()[3], candidates()[0]], doc);
      }
      const wrapper = doc.createElement('div');
      const block = doc.createElement('div');
      block.className = event.block;
      block.textContent = event.block;
      wrapper.append(block);
      return wrapper;
    },
    waitForGuideRetry: async () => {},
    requestStream,
  });
  if (waitForReady) await controller.ready;
  return { main, controller };
}

test('controller preserves unrelated sections without fabricating a selection on failure', async () => {
  let calls = 0;
  const { main } = await mount(async (id, options) => {
    calls += 1;
    assert.equal(options.adaptiveCohorts, true);
    return requestGuideStream(id, {
      ...options,
      fetchImpl: async () => response([
        snapshot(), hero(), ...(calls === 1 ? [section(1, 'learning-stats')] : []),
        { type: 'error', code: 'LLM_TEMPORARILY_UNAVAILABLE' },
      ]),
    });
  });
  assert.equal(calls, 2);
  assert.equal(main.dataset.mockLearnerState, 'error');
  assert.ok(main.querySelector('.learning-stats'));
  assert.equal(main.querySelector('.suggested-cohorts'), null);
  assert.ok(main.querySelector('[role="alert"]'));
});

test('controller binds valid metadata before decoration and keeps the selected carousel after later errors', async () => {
  const { main } = await mount((id, options) => requestGuideStream(id, {
    ...options,
    fetchImpl: async () => response([
      snapshot(), hero(),
      { ...section(1, 'suggested-cohorts'), cohortPresentation: decision() },
      { type: 'error', code: 'GUIDE_INVALID_FORMAT' },
    ]),
  }));
  const block = main.querySelector('.suggested-cohorts');
  assert.equal(main.querySelectorAll('.suggested-cohorts').length, 1);
  assert.equal(block.querySelectorAll('.suggested-cohorts-card').length, 2);
  assert.deepEqual(getCohortHandoff(block).presentation, decision());
  assert.equal(getCohortHandoff(block).candidates.length, 8);
  assert.equal(main.dataset.mockLearnerState, 'error');
});

test('controller preserves the bounded retry and replaces old sections only after a valid new attempt', async () => {
  let calls = 0;
  const { main } = await mount((id, options) => {
    calls += 1;
    return requestGuideStream(id, {
      ...options,
      fetchImpl: async () => response(calls === 1 ? [
        snapshot(), hero(), section(1, 'learning-stats'),
        { type: 'error', code: 'LLM_TEMPORARILY_UNAVAILABLE' },
      ] : [
        snapshot(), hero(),
        { ...section(1, 'suggested-cohorts'), cohortPresentation: decision() },
        completion(),
      ]),
    });
  });
  assert.equal(calls, 2);
  assert.equal(main.dataset.mockLearnerState, 'ready');
  assert.equal(main.querySelector('.learning-stats'), null);
  assert.equal(main.querySelectorAll('.personalized-hero-carousel').length, 1);
  assert.equal(main.querySelectorAll('.suggested-cohorts-card').length, 2);
  assert.equal(getCohortHandoff(main.querySelector('.suggested-cohorts')).candidates.length, 8);
});

test('unsupported or missing controller metadata preserves the selected carousel', async () => {
  const invalid = await mount(async (id, { onSection, onCohortCandidates }) => {
    onCohortCandidates(candidates());
    await onSection(hero());
    await onSection({
      ...section(1, 'suggested-cohorts'),
      cohortPresentation: { ...decision(), presentation: 'unknown' },
    });
  });
  assert.equal(invalid.main.dataset.mockLearnerState, 'ready');
  assert.equal(invalid.main.querySelectorAll('.suggested-cohorts-card').length, 2);
  const missing = await mount(async (id, { onSection, onCohortCandidates }) => {
    onCohortCandidates(candidates());
    await onSection(hero());
    await onSection(section(1, 'suggested-cohorts'));
  });
  const block = missing.main.querySelector('.suggested-cohorts');
  assert.equal(missing.main.dataset.mockLearnerState, 'ready');
  assert.equal(block.querySelectorAll('.suggested-cohorts-card').length, 2);
  assert.equal(getCohortHandoff(block).presentation, null);
  assert.equal(getCohortHandoff(block).candidates.length, 8);
});

test('buffered failure with an empty snapshot does not invent a selected carousel', async () => {
  window.location.search = '?mockLearnerPage=1&guideStream=0&learner=DEMO_USER_012';
  const { main } = await mount((id, options) => {
    assert.equal(options.stream, false);
    return requestGuideStream(id, {
      ...options,
      fetchImpl: async () => ({
        ok: false,
        status: 503,
        json: async () => ({
          error: 'Provider failed', events: [{ ...snapshot(), items: [] }, hero()],
        }),
      }),
    });
  });
  assert.equal(main.querySelector('.suggested-cohorts'), null);
  assert.equal(main.dataset.mockLearnerState, 'error');
});

test('invalid cohort source data stays an error and does not fabricate a fallback carousel', async () => {
  const { main } = await mount(async (id, { onCohortCandidates }) => {
    onCohortCandidates([{ ...candidates()[0], id: 'invalid' }]);
  });
  assert.equal(main.dataset.mockLearnerState, 'error');
  assert.equal(main.querySelector('.suggested-cohorts'), null);
});

test('a late callback from a superseded learner cannot install the old fallback pool', async () => {
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  let firstStarted;
  const started = new Promise((resolve) => { firstStarted = resolve; });
  const main = document.createElement('main');
  const pending = initMockLearnerPage(main, {
    prepareAssets: async () => ({ decorate: async () => {}, dispose() {} }),
    requestStream: async (id, { onCohortCandidates }) => {
      if (id === 'DEMO_USER_012') {
        firstStarted();
        await gate;
        onCohortCandidates(candidates());
      }
      throw new Error('Generation failed');
    },
  });

  const controller = await pending;
  await started;
  await controller.load('DEMO_USER_013');
  release();
  await new Promise((resolve) => { setTimeout(resolve, 0); });
  assert.equal(main.querySelector('.suggested-cohorts'), null);
  assert.equal(main.dataset.mockLearnerState, 'error');
});

['selection', 'failure'].forEach((outcome) => {
  test(`cohort loading stays singular across snapshots and transitions to ${outcome}`, async () => {
    let release;
    const gate = new Promise((resolve) => { release = resolve; });
    const { main, controller } = await mount(async (id, { onCohortCandidates, onSection }) => {
      onCohortCandidates(candidates());
      await onSection(hero());
      onCohortCandidates(candidates());
      await gate;
      if (outcome === 'failure') throw new Error('Provider failed');
      await onSection({ ...section(1, 'suggested-cohorts'), cohortPresentation: decision() });
    }, false);
    await new Promise((resolve) => { setTimeout(resolve, 0); });
    assert.equal(main.querySelectorAll('.suggested-cohorts-loading-section').length, 1);
    assert.equal(main.querySelector('.mock-learner-skeleton'), null);
    assert.equal(main.querySelector('.suggested-cohorts-loading').getAttribute('aria-busy'), 'true');
    assert.equal(main.querySelectorAll('.suggested-cohorts-card').length, 0);
    release();
    await controller.ready;
    assert.equal(main.querySelector('.suggested-cohorts-loading-section'), null);
    assert.equal(main.querySelectorAll('.suggested-cohorts-card').length, outcome === 'failure' ? 0 : 2);
  });
});

test('cohort POC enrichment mode is local opt-in and never leaks into normal runtime', async () => {
  window.location.search = '?mockLearnerPage=1&guideStream=1&learner=DEMO_USER_012&cohortPoc=1';
  const poc = await mount(async (id, { onCohortCandidates, onSection }) => {
    onCohortCandidates(candidates());
    await onSection(hero());
    await onSection({ ...section(1, 'suggested-cohorts'), cohortPresentation: decision() });
  });
  assert.equal(poc.main.querySelectorAll('.cohort-poc-notice').length, 1);
  assert.match(poc.main.querySelector('.cohort-poc-notice').textContent, /Synthetic POC metadata/);

  window.location.search = '?mockLearnerPage=1&guideStream=1&learner=DEMO_USER_012';
  const normal = await mount(async (id, { onCohortCandidates, onSection }) => {
    onCohortCandidates(candidates());
    await onSection(hero());
    await onSection({ ...section(1, 'suggested-cohorts'), cohortPresentation: decision() });
  });
  assert.equal(normal.main.querySelectorAll('.cohort-poc-notice').length, 0);
});
