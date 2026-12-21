/* global globalThis */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDocument, rawBlock } from './helpers/learning-dom.js';
import { DEFAULT_BLOCKS, COLLECTION_HEADINGS, COLLECTION_NOTICES } from '../scripts/default-blocks.js';
import {
  DEFAULT_FOR_YOU_QUERY, requestMockLearnerPage, validateAiContentPage, validateMockLearnerPage,
} from '../scripts/mock-learner-page-api.js';
import { prepareAiContent, decorateAiContent } from '../scripts/ai-content.js';
import requestGuideStream, { GuideRetryableError } from '../scripts/guide-stream.js';
import decorateCollection from '../scripts/learning-collections.js';
import decorateContinue from '../blocks/continue-learning/continue-learning.js';
import decorateSkills from '../blocks/skills-development/skills-development.js';

function collection(doc) {
  const block = doc.createElement('div');
  block.className = 'recommended-learnings';
  const intro = doc.createElement('div');
  const introCell = doc.createElement('div');
  const heading = doc.createElement('h2');
  heading.textContent = COLLECTION_HEADINGS['recommended-learnings'];
  const notice = doc.createElement('p');
  notice.textContent = COLLECTION_NOTICES['recommended-learnings'];
  introCell.append(heading, notice);
  intro.append(introCell);
  block.append(intro);
  const row = doc.createElement('div');
  const body = doc.createElement('div');
  const title = doc.createElement('h3');
  title.textContent = 'Source course';
  body.append(title);
  const facts = doc.createElement('div');
  [['Kind', 'course'], ['Learning object ID', 'course:recommended']].forEach(([label, value]) => {
    const paragraph = doc.createElement('p');
    const strong = doc.createElement('strong');
    strong.textContent = `${label}:`;
    paragraph.append(strong, ` ${value}`);
    facts.append(paragraph);
  });
  row.append(body, facts, doc.createElement('div'));
  block.append(row);
  return block;
}

function examplePage() {
  const names = [DEFAULT_BLOCKS[0], 'recommended-learnings', 'continue-learning',
    'suggested-cohorts', 'personalized-learning-paths'];
  const page = {
    schemaVersion: 4,
    demoOnly: true,
    source: 'synthetic-demo',
    defaultPlan: { schemaVersion: 1, blocks: [...DEFAULT_BLOCKS] },
    optionalPlan: { schemaVersion: 1, blocks: ['continue-learning'] },
    layoutPlan: { schemaVersion: 1, blocks: names },
    sections: names.map((block, planIndex) => ({ block, planIndex, html: '<div></div>' })),
    omittedSections: [],
  };
  return {
    schemaVersion: 5,
    mode: 'synthetic-ai-content',
    demoOnly: true,
    role: 'developer',
    roleStatus: 'resolved',
    page,
    recommendations: [{
      loId: 'course:recommended',
      explanation: { text: 'Learn more & explore.', evidence: [{ kind: 'catalog', text: 'Source course' }] },
    }],
    continuation: { order: ['course:second', 'course:first'], highlight: 'course:second' },
  };
}

test('AI overlay preserves source facts, orders all started courses and displays labelled evidence', () => {
  const doc = createDocument();
  doc.defaultView = {
    matchMedia: () => ({ matches: true }), addEventListener() {}, removeEventListener() {},
  };
  const staging = doc.createElement('div');
  const recommended = collection(doc);
  const started = rawBlock('continue-learning', [
    {
      loId: 'course:first', title: 'First course', state: 'STARTED', progressPercent: 40,
    },
    {
      loId: 'course:second', title: 'Second course', state: 'STARTED', progressPercent: 70,
    },
  ], doc);
  staging.append(recommended, started);
  const data = examplePage();
  validateAiContentPage(data);
  prepareAiContent(staging, data);
  decorateCollection(recommended);
  decorateContinue(started);
  decorateAiContent(staging, data);
  assert.equal(recommended.querySelector('.ai-content-explanation').textContent, 'AI-generated: Learn more & explore.');
  assert.equal(recommended.querySelector('.ai-content-evidence').querySelector('li').textContent, 'catalog: Source course');
  const cards = started.querySelector('.learning-grid').children;
  assert.match(cards[0].textContent, /Second course/);
  assert.match(cards[0].textContent, /AI-suggested next course/);
  assert.match(cards[0].textContent, /70%/);
  assert.match(cards[1].textContent, /First course/);
  assert.match(cards[1].textContent, /40%/);
});

test('v5 rejects invalid generated text and remains distinct from v4', () => {
  const data = examplePage();
  assert.equal(validateMockLearnerPage(data.page), data.page);
  assert.throws(() => validateMockLearnerPage(data));
  data.recommendations[0].explanation.text = '<script>alert(1)</script>';
  assert.throws(() => validateAiContentPage(data));
});

test('only the explicit AI mode sends role learners to the AI-content API', async () => {
  const previous = globalThis.sessionStorage;
  globalThis.sessionStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  try {
    let sent;
    const response = examplePage();
    const result = await requestMockLearnerPage('DEMO_USER_012', {
      mode: 'synthetic-ai-content',
      fetchImpl: async (url, options) => {
        sent = { url, payload: JSON.parse(options.body) };
        return { ok: true, json: async () => response };
      },
    });

    assert.equal(result, response);
    assert.match(sent.url, /DEMO_USER_012\/page$/);
    assert.equal(sent.payload.mode, 'synthetic-ai-content');
    await assert.rejects(requestMockLearnerPage('DEMO_USER_012', { fetchImpl: async () => {} }));
  } finally {
    if (previous === undefined) delete globalThis.sessionStorage;
    else globalThis.sessionStorage = previous;
  }
});

test('guide stream sends one generation request and accepts the backend-resolved role', async () => {
  const cases = [
    ['DEMO_USER_011', 'business-user', ['Campaign workflows'], ['Retail'], ['Customer journeys']],
    ['DEMO_USER_012', 'developer', ['Experience Manager'], [], []],
    ['DEMO_USER_013', 'administrator', ['Access management'], ['Financial services'], ['Configuration and permissions']],
    ['DEMO_USER_014', 'business-leader', ['Digital strategy'], ['Healthcare'], ['Product adoption']],
  ];
  await Promise.all(cases.map(async ([learnerId, role, interest, industry, learning]) => {
    const calls = [];
    const events = [
      {
        type: 'section', index: 0, block: 'personalized-hero-carousel', html: '<div></div>',
      },
      {
        type: 'section', index: 1, block: 'learning-stats', html: '<div></div>',
      },
      { type: 'done', role, demoOnly: true },
    ];
    const body = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode(events.map((event) => JSON.stringify(event)).join('\n')));
        controller.close();
      },
    });

    const fetchImpl = async (url, options) => {
      calls.push({ url, options });
      return { ok: true, body };
    };
    const result = await requestGuideStream(learnerId, { fetchImpl, onSection: async () => {} });
    assert.equal(result.role, role);
    assert.equal(calls.length, 1);
    assert.match(calls[0].url, /\/api\/generate$/);
    assert.equal(calls[0].options.cache, 'no-store');
    const sent = JSON.parse(calls[0].options.body);
    assert.equal(sent.learnerId, learnerId);
    assert.equal(sent.stream, true);
    assert.equal(sent.query, DEFAULT_FOR_YOU_QUERY);
    assert.deepEqual(sent.profile, {
      role, interests: interest, industryInterests: industry, learningInterests: learning,
    });
    assert.equal(sent.context.schemaVersion, 1);
    assert.ok(Array.isArray(sent.context.pages));
  }));
});

test('guide stream rejects the removed context mode before fetching', async () => {
  let fetched = false;
  await assert.rejects(requestGuideStream('DEMO_USER_012', {
    mode: 'context-v1',
    fetchImpl: async () => { fetched = true; },
    onSection: async () => {},
  }));
  assert.equal(fetched, false);
});

test('guide stream reports a stale demo profile without starting the stream', async () => {
  await assert.rejects(requestGuideStream('DEMO_USER_012', {
    fetchImpl: async () => ({
      ok: false,
      status: 400,
      json: async () => ({ code: 'SYNTHETIC_PROFILE_MISMATCH' }),
    }),
    onSection: async () => {},
  }), /learner profile is out of sync/);
});

test('guide stream delivers sections before completion and rejects incomplete streams', async () => {
  const encoder = new TextEncoder();
  const section = (index, block) => ({
    type: 'section', index, block, html: '<div></div>',
  });
  let controller;
  const body = new ReadableStream({ start(value) { controller = value; } });
  const received = [];
  const request = requestGuideStream('DEMO_USER_012', {
    fetchImpl: async (url, options) => {
      assert.match(url, /\/api\/generate$/);
      assert.equal(JSON.parse(options.body).stream, true);
      assert.equal(JSON.parse(options.body).query, DEFAULT_FOR_YOU_QUERY);
      return { ok: true, body };
    },
    onSection: async (event) => { received.push(event.block); },
  });
  controller.enqueue(encoder.encode(`${JSON.stringify(section(0, 'personalized-hero-carousel'))}\n`));
  await new Promise((resolve) => { setTimeout(resolve, 0); });
  assert.deepEqual(received, ['personalized-hero-carousel']);
  const rest = [
    section(1, 'recommended-learnings'),
    section(2, 'suggested-cohorts'),
    section(3, 'personalized-learning-paths'),
    { type: 'done', role: 'developer', demoOnly: true },
  ].map((event) => JSON.stringify(event)).join('\n');
  controller.enqueue(encoder.encode(`${rest}\n`));
  controller.close();
  assert.deepEqual(await request, { role: 'developer' });

  const incomplete = new ReadableStream({
    start(value) {
      value.enqueue(encoder.encode(`${JSON.stringify(section(0, 'personalized-hero-carousel'))}\n`));
      value.close();
    },
  });
  await assert.rejects(requestGuideStream('DEMO_USER_012', {
    fetchImpl: async () => ({ ok: true, body: incomplete }),
    onSection: async () => {},
  }), /ended before/);
});

test('guide stream handles fragmented UTF-8 and rejects duplicate or failed events', async () => {
  const section = (index, block) => ({
    type: 'section', index, block, html: '<div>Café</div>',
  });
  const hero = section(0, 'personalized-hero-carousel');
  const recommended = section(1, 'recommended-learnings');
  const cohorts = section(2, 'suggested-cohorts');
  const paths = section(3, 'personalized-learning-paths');
  const done = { type: 'done', role: 'developer', demoOnly: true };
  const run = async (events) => {
    const bytes = new TextEncoder().encode(events.map((event) => JSON.stringify(event)).join('\n'));
    const body = new ReadableStream({
      start(controller) {
        bytes.forEach((byte) => controller.enqueue(Uint8Array.of(byte)));
        controller.close();
      },
    });
    const received = [];
    const promise = requestGuideStream('DEMO_USER_012', {
      fetchImpl: async () => ({ ok: true, body }),
      onSection: async (event) => { received.push(event); },
    });
    return { promise, received };
  };
  const valid = await run([hero, recommended, cohorts, paths, done]);
  await valid.promise;
  assert.equal(valid.received[1].html, '<div>Café</div>');
  const duplicate = await run([hero, recommended, recommended]);
  await assert.rejects(duplicate.promise, /invalid content/);
  const failed = await run([hero, { type: 'error' }]);
  await assert.rejects(failed.promise, /generation failed/);
  const unavailable = await run([hero, { type: 'error', code: 'GEMINI_TEMPORARILY_UNAVAILABLE' }]);
  await assert.rejects(unavailable.promise, GuideRetryableError);
  const rateLimited = await run([hero, { type: 'error', code: 'GEMINI_RATE_LIMITED' }]);
  await assert.rejects(rateLimited.promise, /rate limited\. Wait a few minutes/);
  const copilotAuth = await run([hero, { type: 'error', code: 'COPILOT_AUTH_REQUIRED' }]);
  await assert.rejects(copilotAuth.promise, /Sign in to GitHub Copilot CLI/);
  const copilotAuthMode = await run([hero, { type: 'error', code: 'COPILOT_AUTH_MODE_INVALID' }]);
  await assert.rejects(copilotAuthMode.promise, /Set COPILOT_AUTH=cli/);
  const ollamaUnavailable = await run([hero, { type: 'error', code: 'OLLAMA_UNAVAILABLE' }]);
  await assert.rejects(ollamaUnavailable.promise, /Start the local Ollama service/);
  const ollamaModel = await run([hero, { type: 'error', code: 'OLLAMA_MODEL_NOT_FOUND' }]);
  await assert.rejects(ollamaModel.promise, /Pull the configured Ollama model/);
  const ollamaTimeout = await run([hero, { type: 'error', code: 'OLLAMA_TIMEOUT' }]);
  await assert.rejects(ollamaTimeout.promise, /Ollama generation timed out/);
  const providerRateLimited = await run([hero, { type: 'error', code: 'LLM_RATE_LIMITED' }]);
  await assert.rejects(providerRateLimited.promise, /selected AI provider is rate limited/);
  const providerUnavailable = await run([hero, { type: 'error', code: 'LLM_TEMPORARILY_UNAVAILABLE' }]);
  await assert.rejects(providerUnavailable.promise, GuideRetryableError);
  const invalidRef = await run([hero, { type: 'error', code: 'GUIDE_INVALID_REFERENCE' }]);
  await assert.rejects(invalidRef.promise, /eligible learning item/);
  const invalidFormat = await run([hero, { type: 'error', code: 'GUIDE_INVALID_FORMAT' }]);
  await assert.rejects(invalidFormat.promise, /valid section/);
  const wrongRole = await run([hero, recommended, cohorts, paths, { ...done, role: 'unsupported' }]);
  await assert.rejects(wrongRole.promise, /invalid content/);
});

test('guide stream accepts an AI-selected skills block without required collection defaults', async () => {
  const events = [
    {
      type: 'section', index: 0, block: 'personalized-hero-carousel', html: '<div></div>',
    },
    {
      type: 'section',
      index: 1,
      block: 'skills-development',
      html: '<div></div>',
    },
    { type: 'done', role: 'developer', demoOnly: true },
  ];
  const body = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(events.map((event) => JSON.stringify(event)).join('\n')));
      controller.close();
    },
  });
  const received = [];
  await requestGuideStream('DEMO_USER_012', {
    fetchImpl: async () => ({ ok: true, body }),
    onSection: async (event) => { received.push(event); },
  });
  const doc = createDocument();
  const staging = doc.createElement('div');
  const block = rawBlock('skills-development', [{ skill: 'JavaScript', evidence: ['PROFILE_DECLARATION'] }], doc);
  staging.append(block);
  decorateSkills(block);
  assert.equal(received[1].block, 'skills-development');
  assert.doesNotMatch(block.textContent, /AI-generated:/);
  assert.match(block.textContent, /Not assessed/);
});
