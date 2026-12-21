import {
  SUGGESTED_COHORTS, COHORT_HEADING, COHORT_NOTICE, COHORT_LABELS, readSuggestedCohorts,
} from './default-blocks.js';
import { MockLearnerPageError } from './mock-learner-page-api.js';
import { el } from './learning-block-utils.js';

export const COHORT_PRESENTATION_CAPABILITY = 'suggestedCohortsPresentationV1';
const handoffs = new WeakMap();
const COUNTS = Object.freeze({
  'featured-stack': [4],
  'compact-grid': [4],
  'wide-pair': [2],
  spotlight: [1],
  'comparison-table': [2, 3],
});
const FIELDS = ['id', 'title', 'description', 'category', 'duration', 'status'];

function requireCohort(condition) {
  if (!condition) throw new MockLearnerPageError('The guide returned invalid cohort metadata.');
}

function fields(value, names) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    && Object.keys(value).length === names.length
    && names.every((name) => Object.hasOwn(value, name));
}

export function validateCohortCandidates(items) {
  requireCohort(Array.isArray(items) && items.length <= 50);
  const ids = new Set();
  items.forEach((item) => {
    requireCohort(fields(item, FIELDS) && FIELDS.every((name) => typeof item[name] === 'string'
      && item[name].trim().length > 0 && item[name].length <= 2000)
      && /^\d{6}$/.test(item.id) && !ids.has(item.id)
      && ['UPCOMING', 'IN_PROGRESS'].includes(item.status));
    ids.add(item.id);
  });
  return structuredClone(items);
}

export function validateCohortPresentation(value, candidates) {
  requireCohort(fields(value, ['block', 'version', 'presentation', 'selectedCohortIds'])
    && value.block === SUGGESTED_COHORTS && value.version === 1
    && typeof value.presentation === 'string' && Object.hasOwn(COUNTS, value.presentation)
    && Array.isArray(value.selectedCohortIds)
    && COUNTS[value.presentation].includes(value.selectedCohortIds.length));
  const ids = new Set(candidates.map((item) => item.id));
  requireCohort(new Set(value.selectedCohortIds).size === value.selectedCohortIds.length
    && value.selectedCohortIds.every((id) => typeof id === 'string' && ids.has(id)));
  return structuredClone(value);
}

export function normalizeCohortPresentation(value, candidates) {
  if (value === undefined || value === null || value === ''
    || (fields(value, []) && Object.keys(value).length === 0)) return null;
  requireCohort(fields(value, ['block', 'version', 'presentation', 'selectedCohortIds'])
    && value.block === SUGGESTED_COHORTS && value.version === 1
    && Array.isArray(value.selectedCohortIds)
    && value.selectedCohortIds.length > 0 && value.selectedCohortIds.length <= candidates.length);
  const ids = new Set(candidates.map((item) => item.id));
  requireCohort(new Set(value.selectedCohortIds).size === value.selectedCohortIds.length
    && value.selectedCohortIds.every((id) => typeof id === 'string' && ids.has(id)));
  if (value.presentation === null || value.presentation === '') {
    return { ...structuredClone(value), presentation: null };
  }
  if (typeof value.presentation !== 'string' || !Object.hasOwn(COUNTS, value.presentation)
    || !COUNTS[value.presentation].includes(value.selectedCohortIds.length)) {
    // eslint-disable-next-line no-console
    console.warn('[suggested-cohorts] Unsupported presentation; using the selected carousel.');
    return { ...structuredClone(value), presentation: null };
  }
  return validateCohortPresentation(value, candidates);
}

function validateSection(items, { candidates, presentation }) {
  requireCohort(items.every((item) => candidates.some((candidate) => (
    FIELDS.every((field) => candidate[field].trim() === item[field])
  ))));
  if (presentation) {
    normalizeCohortPresentation(presentation, candidates);
    requireCohort(items.length === presentation.selectedCohortIds.length
      && items.every((item, index) => item.id === presentation.selectedCohortIds[index]));
  }
}

export function bindCohortHandoff(block, candidates, presentation, options = {}) {
  const { requireSelection = false } = options;
  const handoff = {
    candidates: validateCohortCandidates(candidates),
    presentation: normalizeCohortPresentation(presentation, candidates),
  };
  const { items } = readSuggestedCohorts(block);
  requireCohort(!requireSelection || items.length > 0);
  validateSection(items, handoff);
  handoffs.set(block, {
    ...handoff,
    selectedItems: structuredClone(items),
    selectedCohortIds: items.map((item) => item.id),
  });
}

export function getCohortHandoff(block, items) {
  const handoff = handoffs.get(block);
  if (!handoff) return null;
  if (items) validateSection(items, handoff);
  return structuredClone(handoff);
}

export function createCohortFallbackSection(candidates, doc) {
  const items = validateCohortCandidates(candidates);
  const node = (tag, text) => {
    const result = doc.createElement(tag);
    if (text !== undefined) result.textContent = text;
    return result;
  };
  const section = node('div');
  const block = node('div');
  block.className = SUGGESTED_COHORTS;
  const header = node('div');
  const heading = node('div');
  heading.append(node('h2', COHORT_HEADING), node('p', COHORT_NOTICE));
  header.append(heading);
  block.append(header);
  items.forEach((item) => {
    const row = node('div');
    const body = node('div');
    body.append(node('h3', item.title), node('p', item.description));
    const facts = node('div');
    Object.entries(COHORT_LABELS).forEach(([field, label]) => {
      const paragraph = node('p');
      paragraph.append(node('strong', `${label}:`), ` ${item[field]}`);
      facts.append(paragraph);
    });
    const actions = node('div');
    const paragraph = node('p');
    const link = node('a', 'View cohort');
    link.setAttribute('href', `/cohort/${item.id}`);
    paragraph.append(link);
    actions.append(paragraph);
    row.append(body, facts, actions);
    block.append(row);
  });
  section.append(block);
  bindCohortHandoff(block, items);
  return section;
}

export function createCohortLoadingSection(doc) {
  const section = el(doc, 'div', 'suggested-cohorts-loading-section');
  section.setAttribute('role', 'status');
  section.setAttribute('aria-label', 'Loading suggested cohorts');
  const block = el(doc, 'div', 'suggested-cohorts suggested-cohorts-loading');
  block.setAttribute('aria-busy', 'true');
  block.append(el(doc, 'h2', '', 'Suggested Cohorts'));
  const shapes = el(doc, 'div', 'suggested-cohorts-layout');
  shapes.setAttribute('aria-hidden', 'true');
  for (let index = 0; index < 4; index += 1) {
    const card = el(doc, 'div', index === 0
      ? 'suggested-cohorts-card-featured' : 'suggested-cohorts-card-supporting');
    const copy = el(doc, 'div');
    copy.append(
      el(doc, 'div', 'suggested-cohorts-skeleton suggested-cohorts-skeleton-line'),
      el(doc, 'div', 'suggested-cohorts-skeleton suggested-cohorts-skeleton-line'),
    );
    card.append(el(doc, 'div', 'suggested-cohorts-skeleton suggested-cohorts-skeleton-media'), copy);
    shapes.append(card);
  }
  block.append(shapes);
  section.append(block);
  return section;
}
