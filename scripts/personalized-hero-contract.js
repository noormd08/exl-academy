import {
  CATEGORIES, requireContent, el, text, choice, number, date, image, action,
  suppliedHeading, namedFacts, suppliedActions,
} from './learning-block-utils.js';

export const PERSONALIZED_HERO = 'personalized-hero-carousel';
export const HERO_META_LABELS = Object.freeze({
  schemaVersion: 'Hero schema version', status: 'Hero status',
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

export function readPersonalizedHero(block, doc = block.ownerDocument) {
  requireContent([...block.childNodes].every((node) => node.nodeType === 1
    || (node.nodeType === 3 && !node.textContent.trim())), 'Unexpected Hero text outside rows.');
  const rows = [...block.children];
  requireContent(rows.length > 0 && rows.every((row) => row.tagName === 'DIV'), 'Missing Hero intro.');
  const [intro, metadata] = cells(rows[0], 2);
  const header = content(intro, 'h1', doc);
  const meta = namedFacts(metadata, HERO_META_LABELS);
  requireContent(Object.keys(meta).length === 2
    && number(meta.schemaVersion, {
      required: true, min: 1, max: 1, integer: true,
    }) === 1, 'Invalid Hero schema metadata.');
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
  requireContent(status === 'ready' ? items.length > 0 : items.length === 0, 'Hero status and actual card count disagree.');
  return {
    heading: text(header.title, true), description, status, items,
  };
}

export function verifyPersonalizedHero(block) {
  const count = block.querySelectorAll(':scope > .personalized-hero-content > .personalized-hero-viewport > ul > li').length;
  return block.dataset.learningState === 'ready' && !block.hidden
    && block.classList.contains('learning-block')
    && ['ready', 'empty', 'unavailable'].includes(block.dataset.heroStatus)
    && block.querySelectorAll(':scope > .personalized-hero-header > h1').length === 1
    && block.querySelectorAll(':scope > .personalized-hero-content').length === 1
    && /^\d+$/.test(block.dataset.heroCardCount || '') && Number(block.dataset.heroCardCount) === count
    && (block.dataset.heroStatus === 'ready' ? count > 0 : count === 0);
}
