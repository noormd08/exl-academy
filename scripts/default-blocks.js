import { PERSONALIZED_HERO } from './personalized-hero-contract.js';
import {
  requireContent, namedFacts, text, number, choice, date, learningObject, suppliedActions, action,
} from './learning-block-utils.js';

export const SUGGESTED_COHORTS = 'suggested-cohorts';
export const RECOMMENDED_LEARNINGS = 'recommended-learnings';
export const PERSONALIZED_PATHS = 'personalized-learning-paths';
export const COLLECTION_BLOCKS = Object.freeze([RECOMMENDED_LEARNINGS, PERSONALIZED_PATHS]);
export const DEFAULT_BLOCKS = Object.freeze([
  PERSONALIZED_HERO, SUGGESTED_COHORTS, ...COLLECTION_BLOCKS,
]);
export const COLLECTION_HEADINGS = Object.freeze({
  [RECOMMENDED_LEARNINGS]: 'Recommended Learnings',
  [PERSONALIZED_PATHS]: 'Personalized Learning Paths',
});
export const COLLECTION_NOTICES = Object.freeze({
  [RECOMMENDED_LEARNINGS]: 'Catalog suggestions based on available profile or browsing signals; not enrollments.',
  [PERSONALIZED_PATHS]: 'Existing program enrollments; not live ALM or separately authored custom learning paths.',
});
export const COLLECTION_LABELS = Object.freeze({
  kind: 'Kind',
  loId: 'Learning object ID',
  durationMinutes: 'Duration (minutes)',
  deliveryFormat: 'Learning format',
  category: 'Category',
  duration: 'Duration',
  cohortStatus: 'Cohort status',
  startDate: 'Start date',
  endDate: 'End date',
  state: 'State',
  progressPercent: 'Progress (%)',
});
export const COHORT_HEADING = 'Suggested Cohorts';
export const COHORT_NOTICE = 'Catalog suggestions, not learner enrollments.';
export const COHORT_LABELS = Object.freeze({
  id: 'Cohort ID', category: 'Category', duration: 'Duration', status: 'Cohort status',
});

function children(node, tag, count) {
  requireContent(node && [...node.childNodes].every((child) => child.nodeType === 1
    || (child.nodeType === 3 && !child.textContent.trim())), 'Invalid cohort row content.');
  const nodes = [...node.children];
  requireContent(nodes.length === count && nodes.every((child) => !tag || child.tagName === tag), 'Invalid default row shape.');
  return nodes;
}

function copyText(node) {
  requireContent(node && [...node.childNodes].every((child) => child.nodeType === 3)
    && node.textContent.trim().length > 0 && node.textContent.length <= 2000, 'Invalid cohort text.');
  return node.textContent.trim();
}

function content(cell, tag) {
  requireContent([...cell.childNodes].every((child) => child.nodeType === 1
    || (child.nodeType === 3 && !child.textContent.trim()))
    && cell.children.length === 2 && cell.children[0].tagName === tag
    && cell.children[1].tagName === 'P', 'Invalid cohort heading or description.');
  return { title: copyText(cell.children[0]), description: copyText(cell.children[1]) };
}

export function readSuggestedCohorts(block) {
  const rows = children(block, 'DIV', block.children.length);
  requireContent(rows.length >= 1 && rows.length <= 51 && rows.every((row) => row.tagName === 'DIV'), 'Invalid cohort rows.');
  const header = content(children(rows[0], 'DIV', 1)[0], 'H2');
  requireContent(
    header.title === COHORT_HEADING && header.description === COHORT_NOTICE,
    'Missing cohort notice.',
  );
  const ids = new Set();
  const items = rows.slice(1).map((row) => {
    const [body, facts, actions] = children(row, 'DIV', 3);
    const values = Object.fromEntries(Object.entries(namedFacts(facts, COHORT_LABELS))
      .map(([field, node]) => [field, text(node, true)]));
    const item = { ...content(body, 'H3'), ...values };
    requireContent(
      Object.keys(item).length === 6 && /^\d{6}$/.test(item.id) && !ids.has(item.id)
      && item.category && item.duration && ['UPCOMING', 'IN_PROGRESS', 'COMPLETED'].includes(item.status),
      'Invalid or duplicate cohort facts.',
    );
    ids.add(item.id);
    const [paragraph] = children(actions, 'P', 1);
    const [link] = children(paragraph, 'A', 1);
    requireContent(link.getAttribute('href') === `/cohort/${item.id}` && copyText(link) === 'View cohort', 'Invalid cohort destination.');
    return item;
  });
  return { heading: header.title, notice: header.description, items };
}

export function readLearningCollection(block, doc = block.ownerDocument) {
  const name = COLLECTION_BLOCKS.find((value) => block.classList.contains(value));
  requireContent(name, 'Unknown default learning collection.');
  const rows = children(block, 'DIV', block.children.length);
  requireContent(rows.length >= 1 && rows.length <= 51, 'Invalid collection row count.');
  const header = content(children(rows[0], 'DIV', 1)[0], 'H2');
  requireContent(header.title === COLLECTION_HEADINGS[name]
    && header.description === COLLECTION_NOTICES[name], 'Invalid collection header.');
  const ids = new Set();
  const items = rows.slice(1).map((row) => {
    const [body, facts, actions] = children(row, 'DIV', 3);
    const values = namedFacts(facts, COLLECTION_LABELS);
    const kind = choice(values.kind, ['course', 'learningProgram', 'cohort'], true);
    const bodyNodes = children(body, null, body.children.length);
    requireContent([1, 2].includes(bodyNodes.length) && bodyNodes[0].tagName === 'H3'
      && (bodyNodes.length === 1 || bodyNodes[1].tagName === 'P'), 'Invalid collection card body.');
    const item = {
      title: copyText(body.children[0]),
      kind,
      loId: kind === 'cohort' ? text(values.loId, true) : learningObject(values.loId, kind),
    };
    if (kind === 'cohort') requireContent(/^cohort:\d{6}$/.test(item.loId), 'Invalid cohort reference.');
    if (body.children[1]) item.description = copyText(body.children[1]);
    requireContent(!ids.has(item.loId), 'Duplicate collection reference.');
    ids.add(item.loId);
    if (values.durationMinutes) {
      item.durationMinutes = number(values.durationMinutes, { required: true });
    }
    if (values.deliveryFormat) {
      item.deliveryFormat = kind === 'cohort' ? text(values.deliveryFormat, true)
        : choice(values.deliveryFormat, ['On-Demand', 'VILT', 'Instructor-Led', 'Blended'], true);
    }
    if (kind === 'cohort') {
      requireContent(name === RECOMMENDED_LEARNINGS, 'Cohorts are not program paths.');
      item.cohortStatus = choice(values.cohortStatus, ['UPCOMING', 'IN_PROGRESS'], true);
      ['category', 'duration'].forEach((field) => {
        if (values[field]) item[field] = text(values[field], true);
      });
      ['startDate', 'endDate'].forEach((field) => {
        if (values[field]) item[field] = date(values[field], true);
      });
      if (item.startDate && item.endDate) {
        requireContent(item.startDate.raw <= item.endDate.raw, 'Invalid cohort schedule.');
      }
    } else {
      requireContent(['category', 'duration', 'cohortStatus', 'startDate', 'endDate']
        .every((field) => !values[field]), 'Cohort facts require a cohort.');
    }
    if (name === PERSONALIZED_PATHS) {
      requireContent(kind === 'learningProgram', 'Path cards require learning programs.');
      item.state = choice(values.state, ['ENROLLED', 'STARTED'], true);
      item.progressPercent = number(values.progressPercent, { required: true, max: 100 });
      requireContent(item.state === 'ENROLLED' ? item.progressPercent === 0
        : item.progressPercent > 0 && item.progressPercent < 100, 'Invalid program progress.');
    } else {
      requireContent(!values.state && !values.progressPercent, 'Recommendations are not enrollments.');
    }
    const links = suppliedActions(actions, 1, doc);
    if (links.action) {
      item.action = action(links.action, doc);
      requireContent(name === RECOMMENDED_LEARNINGS && (
        (kind === 'course' && /^\/course\/\d{6}$/.test(item.action.href) && item.action.label === 'View course')
        || (kind === 'cohort' && item.action.href === `/cohort/${item.loId.slice('cohort:'.length)}`
          && item.action.label === 'View cohort')
      ), 'Invalid collection destination.');
    }
    if (kind === 'cohort') requireContent(item.action, 'Cohort recommendations require a destination.');
    return item;
  });
  return { heading: header.title, notice: header.description, items };
}
