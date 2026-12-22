import {
  CATEGORIES, requireContent, el, text, choice, number, date, image, action,
  suppliedHeading, namedFacts, suppliedActions,
} from './learning-block-utils.js';

export const PERSONALIZED_HERO = 'personalized-hero-carousel';
export const HERO_COHORT_LABELS = Object.freeze({
  learnerId: 'Cohort learner ID',
  id: 'Cohort ID',
  title: 'Cohort title',
  status: 'Cohort learner status',
  progressPercent: 'Cohort progress (%)',
  weekProgress: 'Cohort weekly progress (%)',
  source: 'Cohort source',
});
export const HERO_META_LABELS = Object.freeze({
  schemaVersion: 'Hero schema version',
  status: 'Hero status',
  ...Object.fromEntries(Object.entries(HERO_COHORT_LABELS)
    .map(([field, label]) => [`cohort${field[0].toUpperCase()}${field.slice(1)}`, label])),
});
export const HERO_FACT_LABELS = Object.freeze({
  id: 'Slide ID',
  kind: 'Kind',
  loId: 'Learning object ID',
  category: 'Category',
  durationMinutes: 'Duration (minutes)',
  state: 'State',
  progressPercent: 'Progress (%)',
  type: 'Award type',
  relatedLearning: 'Related learning',
  awardedAt: 'Awarded at',
  provenance: 'Source',
});

function cells(node, count) {
  requireContent(node?.tagName === 'DIV' && node.children.length === count
    && [...node.children].every((child) => child.tagName === 'DIV')
    && [...node.childNodes].every((child) => child.nodeType === 1
      || (child.nodeType === 3 && !child.textContent.trim())), 'Invalid Hero rows or cells.');
  return [...node.children];
}

function content(cell, tag, doc) {
  const heading = suppliedHeading(cell, tag);
  const children = [...cell.children];
  requireContent((children.length === 1 || children.length === 2) && children[0] === heading
    && (!children[1] || children[1].tagName === 'P')
    && [...cell.childNodes].every((child) => child.nodeType === 1
      || (child.nodeType === 3 && !child.textContent.trim())), 'Invalid Hero heading or description.');
  return {
    title: el(doc, 'div', '', heading.textContent.trim()),
    description: children[1] || null,
    heading,
  };
}

function destination(value, media = false) {
  requireContent(typeof value === 'string' && value === value.trim()
    && ![...value].some((char) => char.charCodeAt(0) <= 32 || /[\\<>"']/.test(char))
    && ((value.startsWith('/') && !value.startsWith('//'))
      || (!media && value.startsWith('#') && value.length > 1)), 'Hero destinations require approved supplied internal paths.');
}

function readCohort(meta) {
  const cohort = Object.fromEntries(Object.keys(HERO_COHORT_LABELS)
    .map((field) => [field, text(meta[`cohort${field[0].toUpperCase()}${field.slice(1)}`], true)]));
  requireContent(/^DEMO_USER_(?:\d{3}|01[1-4]_1)$/.test(cohort.learnerId) && /^\d{6}$/.test(cohort.id)
    && cohort.source === 'synthetic-demo', 'Cohort highlights require explicit source identities.');
  requireContent(['NOT_STARTED', 'ON_TRACK', 'BEHIND', 'COMPLETED'].includes(cohort.status), 'Invalid cohort status.');
  requireContent(/^\d+(?:\.\d+)?$/.test(cohort.progressPercent), 'Invalid cohort progress.');
  cohort.progressPercent = Number(cohort.progressPercent);
  cohort.weekProgress = cohort.weekProgress.split(',').map((value) => {
    requireContent(/^\d+(?:\.\d+)?$/.test(value.trim()), 'Invalid weekly progress.');
    return Number(value.trim());
  });
  requireContent(cohort.weekProgress.length > 0 && cohort.weekProgress.length <= 12
    && [cohort.progressPercent, ...cohort.weekProgress]
      .every((value) => Number.isFinite(value) && value >= 0 && value <= 100), 'Invalid cohort progress range.');
  let validProgress = cohort.progressPercent > 0 && cohort.progressPercent < 100
    && cohort.weekProgress.some((value) => value < 100);
  if (cohort.status === 'NOT_STARTED') {
    validProgress = cohort.progressPercent === 0
      && cohort.weekProgress.every((value) => value === 0);
  } else if (cohort.status === 'COMPLETED') {
    validProgress = cohort.progressPercent === 100
      && cohort.weekProgress.every((value) => value === 100);
  }
  requireContent(validProgress, 'Cohort state and progress disagree.');
  return cohort;
}

export function readPersonalizedHero(block, doc = block.ownerDocument) {
  requireContent([...block.childNodes].every((node) => node.nodeType === 1
    || (node.nodeType === 3 && !node.textContent.trim())), 'Unexpected Hero text outside rows.');
  const rows = [...block.children];
  requireContent(rows.length > 0 && rows.every((row) => row.tagName === 'DIV'), 'Missing Hero intro.');
  const [intro, metadata] = cells(rows[0], 2);
  const header = content(intro, 'h1', doc);
  const meta = namedFacts(metadata, HERO_META_LABELS);
  const schemaVersion = number(meta.schemaVersion, {
    required: true, min: 1, max: 2, integer: true,
  });
  requireContent(Object.keys(meta).length === (schemaVersion === 1 ? 2 : 9), 'Invalid Hero schema metadata.');
  const cohort = schemaVersion === 2 ? readCohort(meta) : null;
  const status = choice(meta.status, ['ready', 'empty', 'unavailable'], true);
  const items = rows.slice(1).map((row) => {
    const [body, facts, media, actions] = cells(row, 4);
    const supplied = content(body, 'h3', doc);
    const values = namedFacts(facts, HERO_FACT_LABELS);
    const kind = choice(values.kind, ['course', 'learningProgram', 'achievement'], true);
    const id = text(values.id, true);
    const loId = text(values.loId, true);
    const award = kind === 'achievement';
    const type = award ? choice(values.type, ['COURSE_COMPLETION', 'PROGRAM_COMPLETION'], true) : null;
    let learningKind = kind;
    if (award) learningKind = type === 'COURSE_COMPLETION' ? 'course' : 'learningProgram';
    requireContent(/^(course|learningProgram):[A-Za-z0-9_-]+$/.test(loId)
      && loId.startsWith(`${learningKind}:`)
      && (award ? /^achievement:[A-Za-z0-9:_-]+$/.test(id) : id === loId), 'Invalid Hero source identity.');
    const allowedStates = {
      course: ['STARTED'], learningProgram: ['ENROLLED', 'STARTED'], achievement: ['COMPLETED'],
    };
    const state = choice(values.state, allowedStates[kind], true);
    requireContent(
      award ? !Object.hasOwn(values, 'progressPercent') && !Object.hasOwn(values, 'durationMinutes')
        : !['type', 'relatedLearning', 'awardedAt', 'provenance'].some((field) => Object.hasOwn(values, field)),
      'Hero source kinds cannot exchange progress or award evidence.',
    );
    const progress = award ? null : number(values.progressPercent, { required: true, max: 100 });
    requireContent(
      award || (state === 'ENROLLED' ? progress === 0 : progress > 0 && progress < 100),
      'Hero state and supplied progress disagree.',
    );
    [...actions.querySelectorAll('a')].forEach((anchor) => destination(anchor.getAttribute('href')));
    const availableActions = suppliedActions(actions, 2, doc);
    const suppliedImage = image(media, doc);
    const primary = action(availableActions.action, doc);
    const secondary = action(availableActions.secondaryAction, doc);
    if (suppliedImage) destination(suppliedImage.source.getAttribute('src'), true);
    [primary, secondary].filter(Boolean).forEach((link) => destination(link.anchor.getAttribute('href')));
    const duration = number(values.durationMinutes, {
      required: Object.hasOwn(values, 'durationMinutes'), min: 1, integer: true,
    });
    if (award) requireContent(choice(values.provenance, ['synthetic-demo'], true), 'Untrusted Hero award provenance.');
    return {
      source: { row, title: supplied.title, description: supplied.description },
      id,
      kind,
      loId,
      title: text(supplied.title, true),
      description: text(supplied.description),
      category: choice(values.category, CATEGORIES, Object.hasOwn(values, 'category')),
      duration: duration === null ? null : `${text(values.durationMinutes)} min`,
      state,
      progress,
      progressText: award ? '' : text(values.progressPercent, true),
      type,
      relatedLearning: award ? text(values.relatedLearning, true) : null,
      awardedAt: award ? date(values.awardedAt, true) : null,
      image: suppliedImage,
      action: primary,
      secondaryAction: secondary,
    };
  });
  requireContent(new Set(items.map((item) => item.id)).size === items.length, 'Duplicate Hero cards.');
  const description = text(header.description, status !== 'ready' || Boolean(header.description));
  requireContent(status === 'ready' ? items.length > 0 || cohort
    : items.length === 0 && !cohort, 'Hero status and actual card count disagree.');
  return {
    heading: text(header.title, true), description, status, items, cohort,
  };
}

export function verifyPersonalizedHero(block) {
  const count = block.querySelectorAll(':scope > .personalized-hero-content > .personalized-hero-cards > li > article[data-hero-item-id]').length;
  const cohortCount = block.querySelectorAll('[data-hero-cohort-card]').length;
  return block.dataset.learningState === 'ready' && !block.hidden
    && block.classList.contains('learning-block')
    && ['ready', 'empty', 'unavailable'].includes(block.dataset.heroStatus)
    && block.querySelectorAll(':scope > .personalized-hero-header > h1').length === 1
    && block.querySelectorAll(':scope > .personalized-hero-content').length === 1
    && /^\d+$/.test(block.dataset.heroCardCount || '') && Number(block.dataset.heroCardCount) === count
    && cohortCount === (block.dataset.heroCohort === 'true' ? 2 : 0)
    && (block.dataset.heroStatus === 'ready' ? count > 0 || cohortCount === 2 : count === 0 && cohortCount === 0);
}
