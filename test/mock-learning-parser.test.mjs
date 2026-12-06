/* eslint-env node */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LEARNING_BLOCKS } from '../scripts/learning-blocks.js';
import { validateMockLearnerPage, validateRawLearningBlock } from '../scripts/mock-learner-page-api.js';
import { createDocument, fixtureCell, rawBlock } from './helpers/learning-dom.js';
import { course, validRecords } from './fixtures/learning-records.js';
import { PERSONALIZED_HERO } from '../scripts/personalized-hero-contract.js';

function envelope(block, omitted = false) {
  return {
    schemaVersion: 2,
    demoOnly: true,
    source: 'synthetic-demo',
    optionalPlan: { schemaVersion: 1, blocks: [block] },
    sections: [
      { planIndex: 0, block: PERSONALIZED_HERO, html: 'Controlled mandatory section, not parsed in envelope-only tests' },
      ...(omitted ? [] : [{ planIndex: 1, block, html: `<div><div class="${block}"></div></div>` }]),
    ],
    omittedSections: omitted ? [{
      planIndex: 1, block, status: 'empty', reason: 'no_started_courses',
    }] : [],
  };
}

LEARNING_BLOCKS.forEach((name) => {
  test(`${name}: renderable metadata and the real four-cell authoring structure validate`, () => {
    assert.doesNotThrow(() => validateMockLearnerPage(envelope(name)));
    assert.doesNotThrow(() => validateRawLearningBlock(rawBlock(name, validRecords(name)), name));
  });

  test(`${name}: malformed five-cell rows and event attributes are rejected before reconstruction`, () => {
    const extra = rawBlock(name, validRecords(name));
    extra.children[1].append(fixtureCell(extra.ownerDocument, 'Unexpected field'));
    assert.throws(() => validateRawLearningBlock(extra, name));
    const event = rawBlock(name, validRecords(name));
    event.children[0].children[0].setAttribute('onclick', 'Never executed test fixture');
    assert.throws(() => validateRawLearningBlock(event, name));
  });

  test(`${name}: wrong fact/metric identities and incorrect intro headings are rejected`, () => {
    const block = rawBlock(name, validRecords(name));
    if (name === 'learning-stats') block.children[1].children[0].textContent = 'inferred-skills';
    else block.children[1].children[1].querySelector('strong').textContent = 'Undocumented field:';
    assert.throws(() => validateRawLearningBlock(block, name));
    const heading = rawBlock(name, validRecords(name));
    heading.querySelector('h2').tagName = 'H1';
    assert.throws(() => validateRawLearningBlock(heading, name));
  });
});

test('version-2 composition preserves learning grammars and enforces one mandatory plus at most five optional indexes', () => {
  const response = envelope('learning-stats');
  response.optionalPlan.blocks = Array(5).fill('learning-stats');
  response.sections = [response.sections[0], ...Array.from({ length: 5 }, (_, index) => ({
    planIndex: index + 1, block: 'learning-stats', html: '<div>Not parsed by envelope validation</div>',
  }))];
  assert.doesNotThrow(() => validateMockLearnerPage(response));
  response.sections.push({ ...response.sections[0], planIndex: 6 });
  assert.throws(() => validateMockLearnerPage(response));
  assert.throws(() => validateMockLearnerPage(envelope('unknown-learning-block')));
  assert.throws(() => validateMockLearnerPage(envelope('header')));
});

test('new empty omissions require their exact block-specific reasons', () => {
  assert.doesNotThrow(() => validateMockLearnerPage(envelope('continue-learning', true)));
  assert.throws(() => validateMockLearnerPage(envelope('learning-stats', true)));
  const response = envelope('continue-learning', true);
  response.omittedSections[0].reason = 'made_up_empty_reason';
  assert.throws(() => validateMockLearnerPage(response));
});

['#', '//external.test/course', 'https://external.test/course', 'data:text/html,test'].forEach((href) => {
  test(`supplied unsafe navigation is rejected (${href})`, () => {
    const block = rawBlock('recommended-learning', [{ ...course, action: { href, label: 'View supplied learning' } }]);
    assert.throws(() => validateRawLearningBlock(block, 'recommended-learning'));
  });
});

test('local supplied actions and images validate without expanding attributes or inventing sources', () => {
  const block = rawBlock('recommended-learning', [{
    ...course,
    action: { href: '/learning-blocks#preview-target', label: 'View supplied preview' },
    image: { src: '/icons/search.svg', alt: 'Existing local asset used only for the media contract test' },
  }]);
  assert.doesNotThrow(() => validateRawLearningBlock(block, 'recommended-learning'));
  block.querySelector('img').setAttribute('onerror', 'Never executed test fixture');
  assert.throws(() => validateRawLearningBlock(block, 'recommended-learning'));
});

test('external image destinations, duplicate facts and predecorated attributes fail closed', () => {
  const image = rawBlock('learning-spotlight', [{ ...course, image: { src: 'https://external.test/image.png', alt: 'Unapproved' } }]);
  assert.throws(() => validateRawLearningBlock(image, 'learning-spotlight'));
  const repeated = rawBlock('continue-learning', [course]);
  const p = repeated.ownerDocument.createElement('p');
  const label = repeated.ownerDocument.createElement('strong');
  label.textContent = 'State:';
  p.append(label, repeated.ownerDocument.createTextNode(' STARTED'));
  repeated.children[1].children[1].append(p);
  assert.throws(() => validateRawLearningBlock(repeated, 'continue-learning'));
  const decorated = rawBlock('continue-learning', [course]);
  decorated.dataset.blockStatus = 'loaded';
  assert.throws(() => validateRawLearningBlock(decorated, 'continue-learning'));
});

test('rich prerequisites allow explicit lists but never executable or unsupported elements', () => {
  const doc = createDocument();
  const list = doc.createElement('ul');
  const li = doc.createElement('li');
  li.textContent = 'Demo: DOM Events and Interface State';
  list.append(li);
  const block = rawBlock('learning-path', [{ ...course, kind: 'course', prerequisites: list }], doc);
  assert.doesNotThrow(() => validateRawLearningBlock(block, 'learning-path'));
  const script = doc.createElement('script');
  script.textContent = 'Never executed test fixture';
  li.append(script);
  assert.throws(() => validateRawLearningBlock(block, 'learning-path'));
});
