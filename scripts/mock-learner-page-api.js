import { LEARNING_BLOCKS } from './learning-blocks.js';
import {
  FACT_LABELS, factFields, internalUrl, LearningContentError,
} from './learning-block-utils.js';
import {
  PERSONALIZED_HERO, HERO_META_LABELS, HERO_FACT_LABELS, readPersonalizedHero,
} from './personalized-hero-contract.js';
import { pageContext } from './page-context.js';
import { resolveApiOrigin } from './api-config.js';
import {
  DEFAULT_BLOCKS, SUGGESTED_COHORTS, COLLECTION_BLOCKS,
  readSuggestedCohorts, readLearningCollection,
} from './default-blocks.js';

export const DEMO_LEARNERS = Object.freeze([
  Object.freeze({ id: 'DEMO_USER_001', label: 'Developer' }),
  Object.freeze({ id: 'DEMO_USER_002', label: 'Business' }),
  Object.freeze({ id: 'DEMO_USER_003', label: 'Manager' }),
  Object.freeze({ id: 'DEMO_USER_004', label: 'Data Scientist' }),
  Object.freeze({ id: 'DEMO_USER_005', label: 'UX Designer' }),
  Object.freeze({ id: 'DEMO_USER_006', label: 'Marketing Specialist' }),
  Object.freeze({ id: 'DEMO_USER_007', label: 'Project Manager' }),
  Object.freeze({ id: 'DEMO_USER_008', label: 'HR Professional' }),
  Object.freeze({ id: 'DEMO_USER_009', label: 'Cloud Engineer' }),
  Object.freeze({ id: 'DEMO_USER_010', label: 'New Joiner' }),
]);
export const ROLE_DEMO_LEARNERS = Object.freeze([
  Object.freeze({ id: 'DEMO_USER_011', label: 'Business User' }),
  Object.freeze({ id: 'DEMO_USER_012', label: 'Developer' }),
  Object.freeze({ id: 'DEMO_USER_013', label: 'Administrator' }),
  Object.freeze({ id: 'DEMO_USER_014', label: 'Business Leader' }),
  Object.freeze({ id: 'DEMO_USER_011_1', label: 'Business User B' }),
  Object.freeze({ id: 'DEMO_USER_012_1', label: 'Developer B' }),
  Object.freeze({ id: 'DEMO_USER_013_1', label: 'Administrator B' }),
  Object.freeze({ id: 'DEMO_USER_014_1', label: 'Business Leader B' }),
]);

// Frontend implementation support, not a replacement for backend registry eligibility.
export const PAGE_BLOCKS = Object.freeze(['cards', 'columns', 'hero', ...LEARNING_BLOCKS, ...DEFAULT_BLOCKS]);
const LEARNING_EMPTY_REASONS = Object.freeze({
  'learning-spotlight': 'no_featured_learning',
  'continue-learning': 'no_started_courses',
  'recommended-learning': 'no_recommendations',
  'learning-path': 'no_enrolled_learning_program',
  'skills-development': 'no_skill_records',
  achievements: 'no_explicit_achievements',
});
export const DEFAULT_FOR_YOU_QUERY = 'Recommend relevant learning content and next steps for this learner based on the available learning context.';

export class MockLearnerPageError extends Error {
  constructor(message) {
    super(message);
    this.name = 'MockLearnerPageError';
  }
}

function requirePage(valid, message = 'The local page service returned an invalid response.') {
  if (!valid) throw new MockLearnerPageError(message);
}

function hasFields(value, fields) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    && Reflect.ownKeys(value).length === fields.length
    && fields.every((field) => Object.hasOwn(value, field)
      && Object.hasOwn(Object.getOwnPropertyDescriptor(value, field), 'value'));
}

export function isMockLearnerPageEnabled(location) {
  const params = new URLSearchParams(location.search);
  return ['localhost', '127.0.0.1'].includes(location.hostname)
    && params.get('mockLearnerPage') === '1' && params.get('mockForYou') !== '1';
}

export function isCohortPocEnabled(location) {
  if (!isMockLearnerPageEnabled(location)) return false;
  return new URLSearchParams(location.search).get('cohortPoc') === '1';
}

export function validateMockLearnerPage(response) {
  requirePage(hasFields(response, ['schemaVersion', 'demoOnly', 'source', 'defaultPlan', 'optionalPlan', 'layoutPlan', 'sections', 'omittedSections'])
    && response.schemaVersion === 4 && response.demoOnly === true && response.source === 'synthetic-demo'
    && Array.isArray(response.sections) && Array.isArray(response.omittedSections));
  requirePage(hasFields(response.optionalPlan, ['schemaVersion', 'blocks'])
    && response.optionalPlan.schemaVersion === 1 && Array.isArray(response.optionalPlan.blocks));
  requirePage(hasFields(response.defaultPlan, ['schemaVersion', 'blocks'])
    && response.defaultPlan.schemaVersion === 1 && Array.isArray(response.defaultPlan.blocks)
    && Reflect.ownKeys(response.defaultPlan.blocks).length === DEFAULT_BLOCKS.length + 1
    && response.defaultPlan.blocks.length === DEFAULT_BLOCKS.length
    && DEFAULT_BLOCKS.every((name, index) => response.defaultPlan.blocks[index] === name));
  const optional = response.optionalPlan.blocks;
  requirePage(optional.length <= 5
    && Reflect.ownKeys(optional).length === optional.length + 1
    && [...optional].every((name, index) => Object.hasOwn(optional, index)
      && PAGE_BLOCKS.includes(name) && !['hero', 'recommended-learning'].includes(name)
      && !DEFAULT_BLOCKS.includes(name)));
  requirePage(hasFields(response.layoutPlan, ['schemaVersion', 'blocks'])
    && response.layoutPlan.schemaVersion === 1 && Array.isArray(response.layoutPlan.blocks));
  const names = response.layoutPlan.blocks;
  requirePage(Reflect.ownKeys(names).length === names.length + 1
    && names[0] === PERSONALIZED_HERO
    && [...names].every((name, index) => Object.hasOwn(names, index) && PAGE_BLOCKS.includes(name))
    && DEFAULT_BLOCKS.every((name) => names.filter((value) => value === name).length === 1));
  const selected = names.filter((name) => !DEFAULT_BLOCKS.includes(name));
  requirePage(selected.length === optional.length
    && selected.every((name, index) => name === optional[index]));
  const count = response.sections.length + response.omittedSections.length;
  requirePage(count === names.length && count <= DEFAULT_BLOCKS.length + 5);
  const indexes = new Set();
  [[response.sections, false], [response.omittedSections, true]].forEach(([items, omitted]) => {
    requirePage(Reflect.ownKeys(items).length === items.length + 1
      && [...items].every((item, index) => Object.hasOwn(items, index)));
    let previous = -1;
    items.forEach((item) => {
      requirePage(hasFields(item, omitted
        ? ['planIndex', 'block', 'status', 'reason'] : ['planIndex', 'block', 'html']));
      requirePage(Number.isInteger(item.planIndex) && item.planIndex > previous
        && item.planIndex < count && !indexes.has(item.planIndex)
        && item.block === names[item.planIndex]);
      previous = item.planIndex;
      indexes.add(item.planIndex);
      if (omitted) {
        requirePage(!DEFAULT_BLOCKS.includes(item.block) && ['empty', 'blocked'].includes(item.status)
          && typeof item.reason === 'string' && /^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/.test(item.reason));
        requirePage(item.status !== 'empty'
          || (item.block === 'cards' && item.reason === 'no_learner_activity')
          || item.reason === LEARNING_EMPTY_REASONS[item.block]);
      } else {
        requirePage(typeof item.html === 'string' && item.html.length > 0 && item.html.length <= 1000000);
      }
    });
  });
  requirePage(indexes.size === count && response.sections[0]?.planIndex === 0
    && response.sections[0]?.block === PERSONALIZED_HERO
    && DEFAULT_BLOCKS.every((name) => (
      response.sections.filter((section) => section.block === name).length === 1
    )));
  return response;
}

export function validateAiContentPage(response) {
  requirePage(hasFields(response, ['schemaVersion', 'mode', 'demoOnly', 'role', 'roleStatus', 'page', 'recommendations', 'continuation'])
    && response.schemaVersion === 5 && response.mode === 'synthetic-ai-content' && response.demoOnly === true
    && ['business-user', 'developer', 'administrator', 'business-leader'].includes(response.role)
    && ['resolved', 'missing', 'ambiguous'].includes(response.roleStatus)
    && (response.roleStatus === 'resolved' || response.role === 'business-user'));
  validateMockLearnerPage(response.page);
  requirePage(Array.isArray(response.recommendations) && response.recommendations.length <= 6);
  const ids = new Set();
  response.recommendations.forEach((item) => {
    requirePage(hasFields(item, ['loId', 'explanation']) && /^course:[A-Za-z0-9_-]+$/.test(item.loId)
      && !ids.has(item.loId) && hasFields(item.explanation, ['text', 'evidence'])
      && typeof item.explanation.text === 'string' && item.explanation.text.length > 0
      && item.explanation.text.length <= 200 && !/[<>]|https?:|www\./i.test(item.explanation.text)
      && [...item.explanation.text].every((char) => char.charCodeAt(0) >= 32)
      && Array.isArray(item.explanation.evidence) && item.explanation.evidence.length >= 1
      && item.explanation.evidence.length <= 3);
    ids.add(item.loId);
    item.explanation.evidence.forEach((evidence) => {
      const evidenceKinds = ['catalog', 'profile:interest', 'profile:learning-interest',
        'profile:industry-interest', 'profile:product-preference'];
      requirePage(hasFields(evidence, ['kind', 'text']) && evidenceKinds.includes(evidence.kind)
        && typeof evidence.text === 'string' && evidence.text.length > 0 && evidence.text.length <= 2000);
    });
  });
  const { continuation } = response;
  requirePage(hasFields(continuation, ['order', 'highlight']) && Array.isArray(continuation.order)
    && continuation.order.length <= 20
    && new Set(continuation.order).size === continuation.order.length
    && continuation.order.every((id) => typeof id === 'string' && /^course:[A-Za-z0-9_-]+$/.test(id))
    && (continuation.order.length
      ? continuation.order.includes(continuation.highlight) : continuation.highlight === null));
  return response;
}

export async function requestMockLearnerPage(learnerId, { signal, fetchImpl = fetch, mode } = {}) {
  requirePage((mode === 'synthetic-ai-content' ? ROLE_DEMO_LEARNERS : DEMO_LEARNERS)
    .some(({ id }) => id === learnerId), 'Unknown learner.');
  requirePage(mode === undefined || mode === 'synthetic-ai-content', 'Unknown page mode.');
  let response;
  let origin;
  try {
    origin = resolveApiOrigin();
  } catch (error) {
    throw new MockLearnerPageError(error.message);
  }
  try {
    response = await fetchImpl(`${origin}/api/mock/learners/${encodeURIComponent(learnerId)}/page`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: DEFAULT_FOR_YOU_QUERY,
        pageContextHistory: pageContext.getHistory(learnerId),
        ...(mode ? { mode } : {}),
      }),
      cache: 'no-store',
      signal,
    });
  } catch (error) {
    if (signal?.aborted || error.name === 'AbortError') throw error;
    throw new MockLearnerPageError('Unable to reach the local page service. Start the backend and retry.');
  }
  let data;
  try {
    data = await response.json();
  } catch {
    throw new MockLearnerPageError('The local page service returned invalid JSON.');
  }
  if (!response.ok) {
    const messages = {
      400: 'The learner request is invalid.',
      404: 'That learner is not available.',
      429: 'The page planner is rate limited. Try again shortly.',
      502: 'The page planner could not produce a valid page. Try again.',
      503: 'The local page service is unavailable. Check backend data and Gemini configuration.',
    };
    throw new MockLearnerPageError(messages[response.status] || 'Unable to generate the page. Please retry.');
  }
  return mode === 'synthetic-ai-content' ? validateAiContentPage(data) : validateMockLearnerPage(data);
}

function elementChildren(node, tag, count) {
  requirePage(node?.nodeType === 1 && node.tagName === tag);
  requirePage([...node.childNodes].every((child) => child.nodeType === 1
    || (child.nodeType === 3 && !child.textContent.trim())));
  const children = [...node.children];
  if (count !== undefined) requirePage(children.length === count);
  return children;
}

function textOnly(node) {
  requirePage([...node.childNodes].every((child) => child.nodeType === 3));
}

function validateCell(cell, heading) {
  const content = elementChildren(cell, 'DIV');
  requirePage(content.length > 0 && content[0].tagName === heading
    && content[0].textContent.trim());
  textOnly(content[0]);
  content.slice(1).forEach((paragraph) => {
    requirePage(paragraph.tagName === 'P');
    const children = [...paragraph.childNodes];
    if (paragraph.children.length) {
      requirePage(children[0]?.tagName === 'STRONG'
        && children.slice(1).every((child) => child.nodeType === 3));
      textOnly(children[0]);
    } else textOnly(paragraph);
  });
}

function validatePlainContent(cell, heading) {
  const content = elementChildren(cell, 'DIV');
  requirePage(content.length > 0 && content[0].tagName === heading
    && content[0].textContent.trim());
  textOnly(content[0]);
  content.slice(1).forEach((paragraph) => {
    requirePage(paragraph.tagName === 'P');
    textOnly(paragraph);
  });
}

function suppliedUrl(value, doc, image = false) {
  requirePage(typeof value === 'string' && (!image || !value.startsWith('#')));
  try {
    internalUrl(value, doc);
  } catch (error) {
    if (!(error instanceof LearningContentError)) throw error;
    throw new MockLearnerPageError('The local page service returned an unsafe destination.');
  }
}

function validateNewTree(node, block, name, doc, depth = 0) {
  if (node.nodeType === 3) return;
  requirePage(node.nodeType === 1 && depth <= 8
    && ['DIV', 'SPAN', 'H2', 'H3', 'P', 'STRONG', 'EM', 'BR', 'UL', 'OL', 'LI', 'A', 'PICTURE', 'IMG',
      ...(name === PERSONALIZED_HERO ? ['H1'] : [])].includes(node.tagName));
  const attributes = [...node.attributes];
  if (node === block) {
    requirePage(attributes.length === 1 && attributes[0].name === 'class'
      && attributes[0].value === name);
  } else if (node.tagName === 'A') {
    requirePage(attributes.length === 1 && attributes[0].name === 'href');
    suppliedUrl(node.getAttribute('href'), doc);
    textOnly(node);
    const label = node.textContent.trim();
    requirePage(label && label !== node.getAttribute('href') && !/^https?:\/\//i.test(label));
  } else if (node.tagName === 'IMG') {
    requirePage(attributes.length === 2 && node.hasAttribute('src') && node.hasAttribute('alt'));
    suppliedUrl(node.getAttribute('src'), doc, true);
    requirePage(node.childNodes.length === 0);
  } else requirePage(attributes.length === 0);
  [...node.childNodes].forEach((child) => validateNewTree(child, block, name, doc, depth + 1));
}

function validateFacts(cell, name, labels) {
  if (!cell) return new Map();
  const paragraphs = elementChildren(cell, 'DIV');
  const fieldLabels = labels ? Object.values(labels)
    : factFields(name).map((field) => FACT_LABELS[field]);
  const allowed = new Set(fieldLabels.map((label) => `${label}:`));
  const found = new Map();
  paragraphs.forEach((paragraph) => {
    const children = [...paragraph.childNodes];
    requirePage(paragraph.tagName === 'P' && children[0]?.tagName === 'STRONG'
      && children.slice(1).every((child) => child.nodeType === 3));
    textOnly(children[0]);
    const label = children[0].textContent;
    requirePage(allowed.has(label) && !found.has(label));
    found.set(label, children.slice(1).map((child) => child.textContent).join('').trim());
  });
  return found;
}

function validateRich(node) {
  if (node.nodeType === 3) return;
  requirePage(['DIV', 'SPAN', 'P', 'UL', 'OL', 'LI', 'STRONG', 'EM', 'BR', 'A'].includes(node.tagName));
  if (['UL', 'OL'].includes(node.tagName)) {
    elementChildren(node, node.tagName).forEach((child) => requirePage(child.tagName === 'LI'));
  } else if (node.tagName === 'A') textOnly(node);
  [...node.childNodes].forEach(validateRich);
}

function validatePictureCell(cell) {
  const pictures = elementChildren(cell, 'DIV');
  requirePage(pictures.length <= 1);
  if (pictures.length) {
    if (pictures[0].tagName !== 'IMG') {
      const [image] = elementChildren(pictures[0], 'PICTURE', 1);
      requirePage(image.tagName === 'IMG');
    }
  }
}

function validateActionsCell(cell, count) {
  const paragraphs = elementChildren(cell, 'DIV');
  requirePage(paragraphs.length <= count);
  paragraphs.forEach((paragraph) => {
    if (paragraph.tagName !== 'A') {
      const [anchor] = elementChildren(paragraph, 'P', 1);
      requirePage(anchor.tagName === 'A');
    }
  });
}

/** Validates the server-rendered Phase 16 subset before any supplied node/image is copied. */
export function validateRawLearningBlock(block, name, doc = block.ownerDocument) {
  requirePage(LEARNING_BLOCKS.includes(name));
  validateNewTree(block, block, name, doc);
  const rows = elementChildren(block, 'DIV');
  requirePage(rows.length >= 2);
  validatePlainContent(elementChildren(rows[0], 'DIV', 1)[0], 'H2');
  const metrics = new Set();
  rows.slice(1).forEach((row) => {
    const cells = elementChildren(row, 'DIV');
    requirePage(cells.length > 0 && cells.length <= 4);
    if (name === 'learning-stats') {
      requirePage(cells.length >= 3);
      cells.forEach((cell) => {
        requirePage(cell.tagName === 'DIV' && [...cell.childNodes].every((node) => node.nodeType === 3));
      });
      const metric = cells[0].textContent;
      requirePage(['enrolled-courses', 'started-courses', 'completed-courses', 'active-programs',
        'completed-programs', 'recorded-learning-hours', 'assessed-skills'].includes(metric)
        && !metrics.has(metric) && cells[1].textContent.trim());
      metrics.add(metric);
      const value = cells[2].textContent.trim();
      requirePage(value === '' || (/^-?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(value)
        && Number.isFinite(Number(value)) && Number(value) >= 0
        && (metric === 'recorded-learning-hours' || Number.isSafeInteger(Number(value)))));
      return;
    }
    validatePlainContent(cells[0], 'H3');
    const facts = validateFacts(cells[1], name);
    const required = {
      'learning-spotlight': ['kind', 'loId'],
      'continue-learning': ['loId', 'state', 'progressPercent'],
      'recommended-learning': ['kind', 'loId'],
      'learning-path': ['kind'],
      'skills-development': ['evidence'],
      'explore-categories': [],
      achievements: ['type', 'loId', 'relatedLearning', 'state', 'provenance'],
    }[name];
    requirePage(required.every((field) => facts.get(`${FACT_LABELS[field]}:`)));
    if (cells[2]) {
      if (['learning-path', 'skills-development'].includes(name)) validateRich(cells[2]);
      else validatePictureCell(cells[2]);
    }
    if (cells[3]) validateActionsCell(cells[3], name === 'learning-spotlight' ? 2 : 1);
  });
}

export function validateRawPersonalizedHero(block, doc = block.ownerDocument) {
  validateNewTree(block, block, PERSONALIZED_HERO, doc);
  const rows = elementChildren(block, 'DIV');
  requirePage(rows.length >= 1);
  const intro = elementChildren(rows[0], 'DIV', 2);
  validatePlainContent(intro[0], 'H1');
  validateFacts(intro[1], PERSONALIZED_HERO, HERO_META_LABELS);
  rows.slice(1).forEach((row) => {
    const item = elementChildren(row, 'DIV', 4);
    validatePlainContent(item[0], 'H3');
    validateFacts(item[1], PERSONALIZED_HERO, HERO_FACT_LABELS);
    validatePictureCell(item[2]);
    validateActionsCell(item[3], 2);
  });
  try {
    readPersonalizedHero(block, doc);
  } catch (error) {
    if (!(error instanceof LearningContentError)) throw error;
    throw new MockLearnerPageError('The local page service returned an invalid mandatory Hero.');
  }
}

/** Inert parsing and reconstruction shared by the live grammars and the isolated preview. */
function parseEdsSection(section, doc, validateOutline) {
  const outline = section.block === 'cohort-course-outline' && typeof validateOutline === 'function';
  requirePage((PAGE_BLOCKS.includes(section.block) || outline) && typeof section.html === 'string');
  if (outline) requirePage(section.html.length > 0 && section.html.length <= 1000000);
  const template = doc.createElement('template');
  template.innerHTML = section.html;
  requirePage(template.content.childNodes.length === 1);
  const rawSection = template.content.firstChild;
  const [block] = elementChildren(rawSection, 'DIV', 1);
  requirePage(block.tagName === 'DIV' && block.getAttribute('class') === section.block);
  const rows = elementChildren(block, 'DIV');
  const personalizedHero = section.block === PERSONALIZED_HERO;
  const suggestedCohorts = section.block === SUGGESTED_COHORTS;
  const collection = COLLECTION_BLOCKS.includes(section.block);
  const learning = LEARNING_BLOCKS.includes(section.block)
    || personalizedHero || suggestedCohorts || collection;
  if (outline) {
    requirePage(rawSection.attributes.length === 0);
    validateOutline(block, { raw: true });
  } else if (learning) {
    requirePage(rawSection.attributes.length === 0);
    if (suggestedCohorts || collection) {
      validateNewTree(block, block, section.block, doc);
      try {
        if (collection) readLearningCollection(block, doc);
        else readSuggestedCohorts(block);
      } catch (error) {
        if (!(error instanceof LearningContentError)) throw error;
        throw new MockLearnerPageError('The local page service returned an invalid default collection.');
      }
    } else if (personalizedHero) validateRawPersonalizedHero(block, doc);
    else validateRawLearningBlock(block, section.block, doc);
  } else if (section.block === 'cards') {
    requirePage(rows.length > 0);
    rows.forEach((row) => validateCell(elementChildren(row, 'DIV', 1)[0], 'H3'));
  } else if (section.block === 'columns') {
    requirePage(rows.length === 1);
    elementChildren(rows[0], 'DIV', 3).forEach((cell) => validateCell(cell, 'H3'));
  } else {
    requirePage(rows.length === 1);
    validateCell(elementChildren(rows[0], 'DIV', 1)[0], 'H2');
  }
  function copy(node) {
    if (node.nodeType === 3) return doc.createTextNode(node.textContent);
    let tags = learning
      ? ['DIV', 'SPAN', 'H2', 'H3', 'P', 'STRONG', 'EM', 'BR', 'UL', 'OL', 'LI', 'A', 'PICTURE', 'IMG',
        ...(personalizedHero ? ['H1'] : [])]
      : ['DIV', 'H2', 'H3', 'P', 'STRONG'];
    if (outline) tags = ['DIV', 'H2', 'H3', 'H4', 'P', 'STRONG', 'UL', 'LI'];
    requirePage(node.nodeType === 1 && tags.includes(node.tagName));
    const attributes = [...node.attributes];
    if (!learning && !outline) {
      requirePage(node === block
        ? attributes.length === 1 && attributes[0].name === 'class' && attributes[0].value === section.block
        : attributes.length === 0);
    }
    const safe = doc.createElement(node.tagName.toLowerCase());
    if (node === block) safe.className = section.block;
    if (learning && node.tagName === 'A') safe.setAttribute('href', node.getAttribute('href'));
    if (learning && node.tagName === 'IMG') {
      safe.setAttribute('alt', node.getAttribute('alt'));
      safe.setAttribute('src', node.getAttribute('src'));
    }
    [...node.childNodes].forEach((child) => safe.append(copy(child)));
    return safe;
  }
  return copy(rawSection);
}

export function parseMockEdsSection(section, doc = document) {
  requirePage(PAGE_BLOCKS.includes(section.block));
  return parseEdsSection(section, doc);
}

/** Preview-only support leaves the live name/envelope allowlist and preloaded assets unchanged. */
export async function parseCourseOutlineEdsSection(html, doc = document) {
  requirePage(typeof html === 'string', 'The preview requires backend-produced EDS HTML.');
  const { COURSE_OUTLINE, readCourseOutline } = await import('./course-outline-contract.js');
  return parseEdsSection({ block: COURSE_OUTLINE, html: html.trim() }, doc, readCourseOutline);
}
