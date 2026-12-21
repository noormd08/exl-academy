import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createCohortMetadataAdapter, resolveTrustedCohortMetadata,
} from '../scripts/cohort-metadata.js';
import {
  createSuggestedCohortsDecorator, dispose,
} from '../blocks/suggested-cohorts/suggested-cohorts.js';
import { renderCohortLayout } from '../blocks/suggested-cohorts/cohort-layouts.js';
import { createCohortFallbackSection, bindCohortHandoff } from '../scripts/cohort-presentation.js';
import { createDocument } from './helpers/learning-dom.js';
import { cohortRecords, cohortMetadataSource } from './fixtures/cohort-presentation-records.js';
import { createCohortPocResolver, COHORT_POC_METADATA } from '../scripts/cohort-poc-metadata.js';
import { isMockLearnerPageEnabled, isCohortPocEnabled } from '../scripts/mock-learner-page-api.js';

test('synthetic POC composition is loopback/mock-only and uses a separate resolver', () => {
  assert.equal(isMockLearnerPageEnabled(new URL(
    'http://localhost:3000/for-you?mockLearnerPage=1&cohortPoc=1',
  )), true);
  assert.equal(isMockLearnerPageEnabled(new URL(
    'http://localhost:3000/for-you?cohortPoc=1',
  )), false);
  assert.equal(isMockLearnerPageEnabled(new URL(
    'https://example.test/for-you?mockLearnerPage=1&cohortPoc=1',
  )), false);
  assert.equal(isCohortPocEnabled(new URL(
    'http://localhost:3000/for-you?mockLearnerPage=1&cohortPoc=1',
  )), true);
  assert.equal(isCohortPocEnabled(new URL(
    'http://localhost:3000/for-you?mockLearnerPage=1',
  )), false);
  assert.equal(isCohortPocEnabled(new URL(
    'http://localhost:3000/for-you?cohortPoc=1',
  )), false);
  assert.equal(isCohortPocEnabled(new URL(
    'https://example.test/for-you?mockLearnerPage=1&cohortPoc=1',
  )), false);
  const resolve = createCohortPocResolver();
  const resolved = resolve(cohortRecords);
  assert.equal(resolved[0].presentationMetadata.image.alt, 'Synthetic AEM cohort illustration');
  assert.equal(resolved[0].presentationMetadata.products[0].label, 'Adobe Experience Manager');
  const detached = structuredClone(COHORT_POC_METADATA);
  assert.equal(COHORT_POC_METADATA.demoOnly, undefined);
  assert.equal(detached.supplemental.source, 'synthetic-demo');
  assert.deepEqual(resolveTrustedCohortMetadata(cohortRecords)
    .map(({ presentationMetadata }) => presentationMetadata), cohortRecords.map(() => ({})));
});

const source = () => structuredClone(cohortMetadataSource);
const adapter = () => createCohortMetadataAdapter(source());

test('cohort metadata resolves explicit assets/products without mutating six-field records', () => {
  const config = source();
  const before = structuredClone(config);
  const records = structuredClone(cohortRecords).reverse();
  const resolve = createCohortMetadataAdapter(config);
  const resolved = resolve(records);
  assert.deepEqual(config, before);
  assert.deepEqual(resolved.map(({ cohort }) => cohort), records);
  assert.deepEqual(records, [...cohortRecords].reverse());
  const metadata = resolved.at(-1).presentationMetadata;
  assert.deepEqual(metadata.image, {
    src: '/icons/nav-my-learning.svg', alt: 'Synthetic UI test learning illustration',
  });
  assert.deepEqual(metadata.products, config.products.slice(0, 2));
  metadata.image.alt = 'Mutated result';
  config.products[0].label = 'Mutated source';
  const nextMetadata = resolve(records).at(-1).presentationMetadata;
  assert.deepEqual(nextMetadata.products, before.products.slice(0, 2));
  assert.equal(nextMetadata.image.alt, 'Synthetic UI test learning illustration');
  assert.deepEqual(resolveTrustedCohortMetadata(cohortRecords)
    .map(({ presentationMetadata }) => presentationMetadata), cohortRecords.map(() => ({})));
});

[
  ['unknown cohort', (s) => { s.supplemental.cohorts[0].cohortId = '999999'; }],
  ['duplicate cohort', (s) => { s.supplemental.cohorts.push(s.supplemental.cohorts[0]); }],
  ['unknown product', (s) => { s.supplemental.cohorts[0].presentationMetadata.productIds = ['missing']; }],
  ['duplicate product association', (s) => { s.supplemental.cohorts[0].presentationMetadata.productIds.push('product:synthetic-a'); }],
  ['duplicate product registry', (s) => { s.products.push(s.products[0]); }],
  ['missing alternative text', (s) => { delete s.supplemental.cohorts[0].presentationMetadata.image.alt; }],
  ['empty alternative text', (s) => { s.supplemental.cohorts[0].presentationMetadata.image.alt = ''; }],
  ['empty image reference', (s) => { s.supplemental.cohorts[0].presentationMetadata.image.assetId = ''; }],
  ['unknown asset', (s) => { s.supplemental.cohorts[0].presentationMetadata.image.assetId = 'unapproved'; }],
  ['direct image URL', (s) => { s.supplemental.cohorts[0].presentationMetadata.image = { src: '/icons/nav-my-learning.svg', alt: 'Not an asset ID' }; }],
  ['external asset', (s) => { s.assets[0].src = 'https://external.invalid/image.png'; }],
  ['protocol-relative asset', (s) => { s.assets[0].src = '//external/image.png'; }],
  ['signed asset URL', (s) => { s.assets[0].src = '/icons/image.png?token=temporary'; }],
  ['asset traversal', (s) => { s.assets[0].src = '/icons/../image.png'; }],
  ['invalid optional type', (s) => { s.supplemental.cohorts[0].presentationMetadata.productIds = null; }],
  ['invalid image type', (s) => { s.supplemental.cohorts[0].presentationMetadata.image = ''; }],
  ['source-owned field override', (s) => { s.supplemental.cohorts[0].presentationMetadata.title = 'Replacement'; }],
  ['invalid metadata object', (s) => { s.supplemental.cohorts[0].presentationMetadata = []; }],
  ['unmarked source', (s) => { s.supplemental.demoOnly = false; }],
].forEach(([name, mutate]) => {
  test(`cohort metadata rejects ${name}`, () => {
    const config = source();
    mutate(config);
    assert.throws(() => createCohortMetadataAdapter(config), /Invalid cohort presentation metadata/);
  });
});

test('cohort metadata preserves missing optional values and explicit empty associations', () => {
  const config = source();
  config.supplemental.cohorts = [
    { cohortId: cohortRecords[0].id, presentationMetadata: {} },
    { cohortId: cohortRecords[1].id, presentationMetadata: { productIds: [] } },
  ];
  const resolve = createCohortMetadataAdapter(config);
  assert.deepEqual(
    resolve(cohortRecords).map(({ presentationMetadata }) => presentationMetadata),
    [{}, { products: [] }, {}, {}, {}, {}, {}, {}],
  );
  assert.throws(() => resolve([{ ...cohortRecords[0], id: '999999' }]), /Unknown canonical cohort/);
  assert.throws(() => resolve([{ ...cohortRecords[0], image: '/untrusted.png' }]));
});

test('cohort metadata feeds shared images in all five layouts and retains mixed fallbacks', () => {
  const supplementalMetadata = new Map(adapter()(cohortRecords)
    .map((item) => [item.cohort.id, item.presentationMetadata]));
  [
    ['featured-stack', 4], ['compact-grid', 4], ['wide-pair', 2],
    ['spotlight', 1], ['comparison-table', 3],
  ].forEach(([key, count]) => {
    const { element, cards } = renderCohortLayout(key, cohortRecords.slice(0, count), {
      doc: createDocument(), id: 'metadata-layout', supplementalMetadata,
    });
    const img = element.querySelector('img');
    assert.equal(img.getAttribute('src'), '/icons/nav-my-learning.svg');
    assert.equal(img.getAttribute('alt'), 'Synthetic UI test learning illustration');
    assert.equal(element.querySelectorAll('img').length, 1);
    img.dispatch('load');
    assert.equal(element.querySelectorAll('.suggested-cohorts-image-fallback').length, count - 1);
    cards.forEach((card) => card.dispose());
  });
  const { element } = renderCohortLayout('wide-pair', cohortRecords.slice(0, 2), {
    doc: createDocument(), id: 'failed-image', supplementalMetadata,
  });
  element.querySelector('img').dispatch('error');
  assert.equal(element.querySelector('img'), null);
  assert.equal(element.querySelectorAll('.suggested-cohorts-image-fallback').length, 2);
});

function fixture(layout = 'compact-grid', indexes = [3, 0, 2, 1], resolve = adapter()) {
  const doc = createDocument();
  doc.defaultView = {
    matchMedia: () => ({ matches: true }), addEventListener() {}, removeEventListener() {},
  };
  const section = createCohortFallbackSection(indexes.map((i) => cohortRecords[i]), doc);
  const block = section.children[0];
  bindCohortHandoff(block, cohortRecords, {
    block: 'suggested-cohorts',
    version: 1,
    presentation: layout,
    selectedCohortIds: indexes.map((i) => cohortRecords[i].id),
  });
  createSuggestedCohortsDecorator(resolve)(block);
  return block;
}

const ids = (block) => block.querySelectorAll('.suggested-cohorts-card-link')
  .map((link) => link.getAttribute('href').split('/').at(-1));

test('cohort product filters use selected records, preserve order and revalidate cardinality', () => {
  let resolutions = 0;
  const resolve = adapter();
  const block = fixture('compact-grid', [3, 0, 2, 1], (items) => {
    resolutions += 1;
    return resolve(items);
  });
  const filters = block.querySelectorAll('.suggested-cohorts-product-filter');
  assert.deepEqual(
    filters.map((button) => button.textContent),
    ['All products', 'Synthetic product A', 'Synthetic product B'],
  );
  assert.deepEqual(ids(block), [3, 0, 2, 1].map((i) => cohortRecords[i].id));
  filters[1].dispatch('click');
  assert.deepEqual(ids(block), [0, 2, 1].map((i) => cohortRecords[i].id));
  assert.ok(block.querySelector('.suggested-cohorts-list'));
  filters[2].dispatch('click');
  assert.deepEqual(ids(block), [0, 2].map((i) => cohortRecords[i].id));
  assert.ok(block.querySelector('.suggested-cohorts-list'));
  assert.equal(block.querySelector('.suggested-cohorts-navigation').hidden, false);
  filters[0].dispatch('click');
  assert.deepEqual(ids(block), [3, 0, 2, 1].map((i) => cohortRecords[i].id));
  assert.ok(block.classList.contains('suggested-cohorts-layout-compact-grid'));
  assert.equal(resolutions, 1);
  dispose(block);
  assert.ok(filters.every((filter) => filter.listeners.size === 0));
});

test('cohort product/category intersection uses the existing empty state and recovers', () => {
  const block = fixture();
  const categories = block.querySelector('.suggested-cohorts-category-filters')
    .querySelectorAll('button');
  const products = block.querySelectorAll('.suggested-cohorts-product-filter');
  products[1].dispatch('click');
  products[2].dispatch('click');
  categories.find((button) => button.textContent === 'Analytics').dispatch('click');
  assert.equal(ids(block).length, 0);
  assert.match(block.textContent, /No cohorts are currently available/);
  assert.equal(block.querySelector('.suggested-cohorts-navigation').hidden, true);
  categories[0].dispatch('click');
  assert.deepEqual(ids(block), [0, 2].map((i) => cohortRecords[i].id));
  products[0].dispatch('click');
  assert.deepEqual(ids(block), [3, 0, 2, 1].map((i) => cohortRecords[i].id));
});

test('fallback carousel filters never reveal unselected candidates', () => {
  const doc = createDocument();
  doc.defaultView = {
    matchMedia: () => ({ matches: true }), addEventListener() {}, removeEventListener() {},
  };
  const selected = [cohortRecords[1], cohortRecords[0]];
  const block = createCohortFallbackSection(selected, doc).children[0];
  bindCohortHandoff(block, cohortRecords);
  createSuggestedCohortsDecorator(adapter())(block);
  const categories = block.querySelector('.suggested-cohorts-category-filters')
    .querySelectorAll('button');
  const products = block.querySelectorAll('.suggested-cohorts-product-filter');
  assert.deepEqual(ids(block), selected.map((item) => item.id));
  products[2].dispatch('click');
  assert.deepEqual(ids(block), [cohortRecords[0].id]);
  categories.find((button) => button.textContent === 'Analytics').dispatch('click');
  assert.deepEqual(ids(block), []);
  assert.match(block.textContent, /No cohorts are currently available/);
  categories[0].dispatch('click');
  products[0].dispatch('click');
  assert.deepEqual(ids(block), selected.map((item) => item.id));
  assert.match(block.querySelector('[role="status"]').textContent, /2 suggested cohorts shown/);
});

test('cohort product options exclude ineligible records and missing metadata cannot be injected by DOM', () => {
  const config = source();
  config.supplemental.cohorts[2].presentationMetadata.productIds = ['product:unused'];
  const doc = createDocument();
  doc.defaultView = {
    matchMedia: () => ({ matches: true }), addEventListener() {}, removeEventListener() {},
  };
  const eligible = cohortRecords.slice(0, 2);
  const section = createCohortFallbackSection(eligible, doc);
  const block = section.children[0];
  block.dataset.productMetadata = JSON.stringify(config);
  createSuggestedCohortsDecorator(createCohortMetadataAdapter(config))(block);
  assert.equal(block.textContent.includes('Unused synthetic product'), false);
  dispose(block);
  const cleanBlock = createCohortFallbackSection(eligible, doc).children[0];
  cleanBlock.dataset.productMetadata = JSON.stringify(config);
  createSuggestedCohortsDecorator()(cleanBlock);
  assert.equal(cleanBlock.querySelector('.suggested-cohorts-product-filter'), null);
  assert.equal(cleanBlock.querySelector('img'), null);
});

test('cohort comparison accepts explicit shared IDs but remains gated in the normal decorator', () => {
  const resolve = adapter();
  const supplementalMetadata = new Map(resolve(cohortRecords)
    .map((item) => [item.cohort.id, item.presentationMetadata]));
  [[0, 3], [0, 7]].forEach((indexes) => {
    assert.throws(() => renderCohortLayout('comparison-table', indexes.map((i) => cohortRecords[i]), {
      doc: createDocument(), id: 'missing-products', supplementalMetadata,
    }), /shared product metadata/);
  });
  const separate = source();
  separate.supplemental.cohorts[1].presentationMetadata.productIds = ['product:unused'];
  assert.throws(() => renderCohortLayout('comparison-table', cohortRecords.slice(0, 2), {
    doc: createDocument(),
    id: 'no-common-product',
    supplementalMetadata: new Map(createCohortMetadataAdapter(separate)(cohortRecords)
      .map((item) => [item.cohort.id, item.presentationMetadata])),
  }), /shared product metadata/);
  const block = fixture('comparison-table', [0, 1, 2], resolve);
  assert.equal(block.querySelector('table'), null);
  assert.equal(ids(block).length, 3);
  assert.doesNotMatch(block.textContent, /Rating|Difficulty|Starts/);
  assert.throws(() => renderCohortLayout('comparison-table', [
    { ...cohortRecords[0], duration: '' }, cohortRecords[1],
  ], { doc: createDocument(), id: 'missing-duration', supplementalMetadata }));
});

test('cohort filters dispose old image listeners and do not retry failed assets', () => {
  const block = fixture();
  const failed = block.querySelector('img');
  failed.dispatch('error');
  const filters = block.querySelectorAll('.suggested-cohorts-product-filter');
  filters[2].dispatch('click');
  assert.equal(block.querySelector('img'), null);
  filters[0].dispatch('click');
  assert.equal(block.querySelector('img'), null);
  const pendingBlock = fixture();
  const pending = pendingBlock.querySelector('img');
  pendingBlock.querySelectorAll('.suggested-cohorts-product-filter')[1].dispatch('click');
  assert.equal(pending.listeners.size, 0);
  dispose(pendingBlock);
});

test('cohort filter changes announce visible counts and preserve live region state', () => {
  const block = fixture();
  const status = block.querySelector('[role="status"]');
  assert.equal(status.getAttribute('aria-live'), 'polite');
  assert.match(status.textContent, /4 suggested cohorts shown/);
  const product = block.querySelectorAll('.suggested-cohorts-product-filter');
  product[1].dispatch('click');
  assert.match(status.textContent, /3 suggested cohorts shown/);
  assert.match(status.textContent, /Synthetic product A/);
  product[2].dispatch('click');
  assert.match(status.textContent, /2 suggested cohorts shown/);
  assert.match(status.textContent, /Synthetic product B/);
});
