import { el, requireContent } from '../../scripts/learning-block-utils.js';
import { validateCohortCandidates } from '../../scripts/cohort-presentation.js';
import { createCohortCard, cohortDestination, COHORT_STATUS } from './cohort-card.js';

export const RUNTIME_COHORT_LAYOUTS = Object.freeze([
  'featured-stack', 'compact-grid', 'wide-pair', 'spotlight',
]);
const COUNTS = Object.freeze({
  'featured-stack': [4],
  'compact-grid': [4],
  'wide-pair': [2],
  spotlight: [1],
  'comparison-table': [2, 3],
});

function comparisonProducts(items, metadata, supplementalMetadata) {
  if (supplementalMetadata) {
    const products = items.map((item) => supplementalMetadata.get(item.id)?.products);
    requireContent(products.every((values) => Array.isArray(values) && values.length > 0)
      && products[0].some(({ id }) => products.every((values) => values.some(
        (product) => product.id === id,
      ))), 'Comparison requires explicit shared product metadata.');
    return products.map((values) => values.map(({ label }) => label));
  }
  requireContent(metadata?.schemaVersion === 1 && metadata.demoOnly === true
    && metadata.source === 'synthetic-demo' && metadata.productsByCohort
    && typeof metadata.productsByCohort === 'object'
    && !Array.isArray(metadata.productsByCohort), 'Explicit synthetic comparison proof is required.');
  const products = items.map((item) => metadata.productsByCohort[item.id]);
  requireContent(
    products.every((values) => Array.isArray(values) && values.length > 0
    && values.length <= 20 && new Set(values).size === values.length
    && values.every((value) => typeof value === 'string' && value.trim()
      && value === value.trim() && value.length <= 120 && !/[<>\r\n]/.test(value))),
    'Invalid explicit comparison products.',
  );
  requireContent(
    products[0].some((value) => products.every((values) => values.includes(value))),
    'Comparison requires a shared recorded product.',
  );
  return products;
}

export function renderComparisonTable(items, {
  doc, id, metadata, supplementalMetadata, imageFailures,
}) {
  validateCohortCandidates(items);
  requireContent([2, 3].includes(items.length), 'Compare two or three cohorts.');
  const products = comparisonProducts(items, metadata, supplementalMetadata);
  const element = el(doc, 'div', 'suggested-cohorts-comparison');
  element.id = `${id}-items`;
  element.tabIndex = 0;
  element.setAttribute('role', 'region');
  element.setAttribute('aria-label', 'Compare suggested cohorts; scroll horizontally for more columns');
  const table = el(doc, 'table', 'suggested-cohorts-table');
  table.append(el(doc, 'caption', 'suggested-cohorts-sr', 'Compare suggested cohorts'));
  const head = el(doc, 'thead');
  const header = el(doc, 'tr');
  const label = el(doc, 'th', '', 'Cohort');
  label.setAttribute('scope', 'col');
  header.append(label);
  const cards = items.map((item, index) => {
    const th = el(doc, 'th');
    th.setAttribute('scope', 'col');
    const card = createCohortCard(item, {
      doc,
      id,
      index,
      variant: 'comparison',
      tag: 'div',
      presentationMetadata: supplementalMetadata?.get(item.id),
      imageFailures,
    });
    th.append(card.li);
    header.append(th);
    return { ...card, nodes: [th] };
  });
  head.append(header);
  const body = el(doc, 'tbody');
  [
    ['Products', (item, index) => products[index].join(', ')],
    ['Status', (item) => COHORT_STATUS[item.status]],
    ['Duration', (item) => item.duration],
    ['Category', (item) => item.category],
    ['Description', (item) => item.description],
    ['View cohort', null],
  ].forEach(([name, value]) => {
    const row = el(doc, 'tr');
    const heading = el(doc, 'th', '', name);
    heading.setAttribute('scope', 'row');
    row.append(heading);
    items.forEach((item, index) => {
      const cell = el(doc, 'td');
      if (value) cell.textContent = value(item, index);
      else {
        const link = el(doc, 'a', 'suggested-cohorts-action', 'View cohort');
        link.setAttribute('href', cohortDestination(item, doc));
        link.setAttribute('aria-label', `View cohort: ${item.title}`);
        cell.append(link);
      }
      cards[index].nodes.push(cell);
      row.append(cell);
    });
    body.append(row);
  });
  table.append(head, body);
  element.append(table);
  return { element, cards };
}

export function supportsCohortLayout(key, items) {
  return Object.hasOwn(COUNTS, key) && COUNTS[key].includes(items.length);
}

export function renderCohortLayout(key, items, {
  doc, id, comparisonMetadata, supplementalMetadata, imageFailures,
} = {}) {
  validateCohortCandidates(items);
  requireContent(
    supportsCohortLayout(key, items),
    'Invalid cohort layout or selection count.',
  );
  if (key === 'comparison-table') {
    return renderComparisonTable(items, {
      doc, id, metadata: comparisonMetadata, supplementalMetadata, imageFailures,
    });
  }
  const element = el(doc, 'ul', `suggested-cohorts-layout suggested-cohorts-${key}`);
  element.id = `${id}-items`;
  element.setAttribute('aria-label', 'Suggested cohorts');
  const cards = items.map((item, index) => {
    let variant = key;
    if (key === 'featured-stack') variant = index === 0 ? 'featured' : 'supporting';
    const card = createCohortCard(item, {
      doc,
      id,
      index,
      variant,
      presentationMetadata: supplementalMetadata?.get(item.id),
      imageFailures,
    });
    element.append(card.li);
    return card;
  });
  return { element, cards };
}
