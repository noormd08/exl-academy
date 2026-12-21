import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDocument } from './helpers/learning-dom.js';
import {
  createCohortFallbackSection, bindCohortHandoff, validateCohortPresentation,
} from '../scripts/cohort-presentation.js';
import decorate, { dispose } from '../blocks/suggested-cohorts/suggested-cohorts.js';
import { createCohortCard } from '../blocks/suggested-cohorts/cohort-card.js';
import { renderCohortLayout } from '../blocks/suggested-cohorts/cohort-layouts.js';
import { cohortRecords, comparisonProof } from './fixtures/cohort-presentation-records.js';

function fixture(key, indexes) {
  const doc = createDocument();
  doc.defaultView = {
    matchMedia: () => ({ matches: true }), addEventListener() {}, removeEventListener() {},
  };
  const items = indexes.map((index) => cohortRecords[index]);
  const section = createCohortFallbackSection(items, doc);
  const block = section.children[0];
  const presentation = key === undefined ? undefined : {
    block: 'suggested-cohorts',
    version: 1,
    presentation: key,
    selectedCohortIds: items.map((item) => item.id),
  };
  bindCohortHandoff(block, cohortRecords, presentation);
  return { doc, block, items };
}

[
  ['featured-stack', [3, 0, 2, 1]], ['compact-grid', [2, 1, 3, 0]],
  ['wide-pair', [1, 0]], ['spotlight', [2]],
].forEach(([key, indexes]) => {
  test(`cohort layout ${key} routes through the original decorator in selected order`, () => {
    const { block, items } = fixture(key, indexes);
    decorate(block);
    assert.ok(block.classList.contains(`suggested-cohorts-layout-${key}`));
    assert.equal(block.querySelectorAll('.suggested-cohorts-card').length, indexes.length);
    assert.deepEqual(block.querySelectorAll('.suggested-cohorts-card-link')
      .map((link) => link.getAttribute('href')), items.map((item) => `/cohort/${item.id}`));
    assert.equal(block.querySelectorAll('.suggested-cohorts-image-fallback').length, indexes.length);
    assert.equal(block.querySelectorAll('img').length, 0);
    assert.equal(block.querySelector('.suggested-cohorts-navigation').hidden, true);
    if (key === 'featured-stack') {
      assert.equal(block.querySelector('.suggested-cohorts-card-featured').querySelector('h3').textContent, items[0].title);
      assert.equal(block.querySelectorAll('.suggested-cohorts-card-supporting').length, 3);
    }
    if (key === 'spotlight') assert.equal(block.querySelector('.suggested-cohorts-action').getAttribute('href'), `/cohort/${items[0].id}`);
  });
});

test('cohort missing metadata and unavailable comparison retain selected fallback records', () => {
  [undefined, 'comparison-table'].forEach((key) => {
    const { block } = fixture(key, [2, 0]);
    decorate(block);
    assert.equal(block.querySelectorAll('.suggested-cohorts-card').length, 2);
    assert.ok(block.querySelector('.suggested-cohorts-list'));
    assert.equal(block.querySelector('table'), null);
    assert.equal(block.classList.contains('suggested-cohorts-adaptive'), false);
  });
});

test('cohort mismatched rows recover from the trusted selected records', () => {
  const { block } = fixture('wide-pair', [1, 0]);
  block.children[1].querySelector('h3').textContent = 'Tampered title';
  decorate(block);
  assert.equal(block.querySelectorAll('.suggested-cohorts-card').length, 2);
  assert.equal(block.textContent.includes('Tampered title'), false);
});

test('legacy source-backed carousel retains its complete explicitly supplied collection', () => {
  const doc = createDocument();
  doc.defaultView = {
    matchMedia: () => ({ matches: true }), addEventListener() {}, removeEventListener() {},
  };
  const block = createCohortFallbackSection(cohortRecords, doc).children[0];
  decorate(block);
  assert.equal(block.querySelectorAll('.suggested-cohorts-card').length, cohortRecords.length);
});

test('cohort unsupported keys and unknown selected IDs are rejected at the existing boundary', () => {
  [
    { presentation: 'untrusted-module', selectedCohortIds: [cohortRecords[0].id] },
    { presentation: 'spotlight', selectedCohortIds: ['999999'] },
  ].forEach((value) => assert.throws(() => validateCohortPresentation({
    block: 'suggested-cohorts', version: 1, ...value,
  }, cohortRecords)));
});

test('cohort adaptive filtering preserves order and all filter listeners are disposed', () => {
  const { block } = fixture('compact-grid', [0, 1, 2, 3]);
  decorate(block);
  const filters = block.querySelectorAll('.suggested-cohorts-filter');
  const list = block.querySelector('.suggested-cohorts-layout');
  list.scrollTo = () => {};
  filters[2].dispatch('click');
  assert.deepEqual(list.children.filter((card) => !card.hidden)
    .map((card) => card.querySelector('h3').textContent), [cohortRecords[1].title]);
  filters[0].dispatch('click');
  assert.equal(list.children.filter((card) => !card.hidden).length, 4);
  dispose(block);
  assert.ok(filters.every((filter) => filter.listeners.size === 0));
  assert.equal(block.classList.contains('suggested-cohorts-adaptive'), false);
});

test('cohort images keep a stable fallback, accept local alt text, fail once and clean up', () => {
  const doc = createDocument();
  const make = () => createCohortCard(cohortRecords[0], {
    doc,
    id: 'image-test',
    index: 0,
    variant: 'wide-pair',
    image: { src: '/icons/nav-my-learning.svg', alt: 'Supplied local cohort illustration' },
  });
  const card = make();
  const image = card.li.querySelector('img');
  assert.equal(image.getAttribute('alt'), 'Supplied local cohort illustration');
  assert.equal(image.hidden, true);
  image.dispatch('load');
  assert.equal(image.hidden, false);
  assert.equal(card.li.querySelector('.suggested-cohorts-image-fallback'), null);
  assert.equal(image.listeners.size, 0);
  const failure = make();
  failure.li.querySelector('img').dispatch('error');
  assert.equal(failure.li.querySelector('img'), null);
  assert.equal(failure.li.querySelector('.suggested-cohorts-media').getAttribute('aria-label'), 'Cohort: no image available');
  const pending = make();
  const pendingImage = pending.li.querySelector('img');
  pending.dispose();
  assert.equal(pendingImage.listeners.size, 0);
  assert.throws(() => createCohortCard(cohortRecords[0], {
    doc, id: 'unsafe', index: 0, image: { src: 'https://external.invalid/image.png', alt: '' },
  }));
  assert.throws(() => createCohortCard({ ...cohortRecords[0], id: '../escape' }, {
    doc, id: 'unsafe', index: 0,
  }));
});

test('cohort comparison renders only explicitly supplied synthetic products and existing facts', () => {
  [2, 3].forEach((count) => {
    const doc = createDocument();
    const items = cohortRecords.slice(0, count);
    const { element, cards } = renderCohortLayout('comparison-table', items, {
      doc, id: 'comparison-test', comparisonMetadata: comparisonProof,
    });
    assert.equal(cards.length, count);
    assert.equal(element.querySelectorAll('.suggested-cohorts-card').length, count);
    assert.equal(element.querySelectorAll('caption').length, 1);
    assert.equal(element.querySelectorAll('[scope="col"]').length, count + 1);
    assert.match(element.textContent, /Synthetic shared product/);
    assert.doesNotMatch(element.textContent, /Rating|Difficulty|Level/);
    assert.ok(cards.every((card) => card.nodes.length === 7));
    assert.throws(() => renderCohortLayout('comparison-table', items, { doc, id: 'no-proof' }));
    assert.throws(() => renderCohortLayout('comparison-table', items, {
      doc,
      id: 'invalid-proof',
      comparisonMetadata: {
        ...comparisonProof,
        productsByCohort: Object.fromEntries(items.map((item, index) => [item.id, [`Separate ${index}`]])),
      },
    }));
  });
});
