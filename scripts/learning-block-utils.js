import { moveInstrumentation } from './instrumentation.js';

export const LEARNING_FIELDS = Object.freeze({
  'learning-spotlight': ['kind', 'loId', 'title', 'description', 'category', 'difficulty', 'durationMinutes', 'image', 'action', 'secondaryAction'],
  'learning-stats': ['metric', 'label', 'value', 'supporting'],
  'continue-learning': ['loId', 'title', 'description', 'category', 'difficulty', 'durationMinutes', 'deliveryFormat', 'state', 'progressPercent', 'image', 'action'],
  'recommended-learning': ['kind', 'loId', 'title', 'description', 'category', 'difficulty', 'durationMinutes', 'skills', 'deliveryFormat', 'reason', 'image', 'action'],
  'learning-path': ['kind', 'loId', 'title', 'description', 'state', 'progressPercent', 'access', 'prerequisites', 'action'],
  'skills-development': ['skill', 'category', 'description', 'evidence', 'related', 'score', 'scoreScale', 'assessedAt', 'practiceLabel', 'provenance', 'action'],
  'explore-categories': ['category', 'description', 'courseCount', 'subcategories', 'image', 'action'],
  achievements: ['title', 'description', 'type', 'loId', 'relatedLearning', 'state', 'awardedAt', 'certificateStatus', 'certificateId', 'provenance', 'image', 'action'],
});
export const LEARNING_CELLS = Object.freeze(Object.fromEntries(
  Object.keys(LEARNING_FIELDS).map((name) => {
    if (name === 'learning-stats') return [name, LEARNING_FIELDS[name]];
    const third = { 'learning-path': 'prerequisites', 'skills-development': 'related' }[name] || 'image';
    return [name, ['content', 'facts', third, 'actions']];
  }),
));
export const FACT_LABELS = Object.freeze({
  kind: 'Kind',
  loId: 'Learning object ID',
  category: 'Category',
  difficulty: 'Difficulty',
  durationMinutes: 'Duration (minutes)',
  deliveryFormat: 'Learning format',
  state: 'State',
  progressPercent: 'Progress (%)',
  skills: 'Skills covered',
  reason: 'Recommendation context',
  access: 'Access',
  evidence: 'Evidence',
  score: 'Assessment score',
  scoreScale: 'Assessment scale',
  assessedAt: 'Assessed at',
  practiceLabel: 'Practice label',
  provenance: 'Source',
  courseCount: 'Course count',
  subcategories: 'Subcategories',
  type: 'Award type',
  relatedLearning: 'Related learning',
  awardedAt: 'Awarded at',
  certificateStatus: 'Certificate status',
  certificateId: 'Certificate ID',
});

export function titleField(name) {
  return { 'skills-development': 'skill', 'explore-categories': 'category' }[name] || 'title';
}

export function factFields(name) {
  return LEARNING_FIELDS[name].filter((field) => ![
    titleField(name), 'description', 'image', 'action', 'secondaryAction', 'related', 'prerequisites',
  ].includes(field));
}
export const CATEGORIES = Object.freeze([
  'Technology', 'Business', 'Leadership', 'Data & AI', 'Design & UX', 'Marketing', 'Project Management',
]);
export const STATES = Object.freeze({
  ENROLLED: 'Enrolled (not started)', STARTED: 'In progress', COMPLETED: 'Completed', UNAVAILABLE: 'Unavailable',
});
export const EVIDENCE = Object.freeze({
  PROFILE_DECLARATION: 'Declared skill',
  INTEREST: 'Learning interest',
  GOAL: 'Learning target',
  COURSE_COMPLETION: 'Course-completion evidence',
  ASSESSMENT: 'Assessment-backed practice',
});
const SCALAR_TAGS = new Set(['DIV', 'SPAN', 'P', 'STRONG', 'EM', 'BR']);
const RICH_TAGS = new Set([...SCALAR_TAGS, 'UL', 'OL', 'LI', 'A']);
const decorated = new WeakSet();
let headingNumber = 0;

export class LearningContentError extends Error {}

export function requireContent(condition, message = 'Invalid supplied content.') {
  if (!condition) throw new LearningContentError(message);
}

export function cleanDisplayCopy(value, { capitalize = true } = {}) {
  const source = String(value);
  if (/^[\w:-]+$/.test(source.trim()) && /[:_]/.test(source.trim())) return source;
  const cleaned = source
    .replace(/\bDemo(?:\s+Program)?\s*:\s*/gi, '')
    .replace(/\bDemo\s+award\s*:\s*/gi, '')
    .replace(/\b(?:synthetic|fictional|simulated|demo|mock|fixture)s?(?:[-_][\w]+)*\b/gi, '')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/ {2,}/g, ' ')
    .trim();
  return capitalize ? cleaned.replace(/^[a-z]/, (letter) => letter.toUpperCase()) : cleaned;
}

export function el(doc, tag, className = '', value = null) {
  const node = doc.createElement(tag);
  if (className) node.className = className;
  if (value !== null) node.textContent = cleanDisplayCopy(value);
  return node;
}

function checkAttributes(node) {
  [...node.attributes].forEach(({ name }) => {
    requireContent(!/^on/i.test(name) && name !== 'style', 'Unsafe supplied attributes.');
  });
}

export function instrument(source, target) {
  if (source) {
    moveInstrumentation(source, target);
    const field = source.querySelector('[data-aue-prop], [data-richtext-prop]');
    if (field) moveInstrumentation(field, target);
  }
  return target;
}

export function text(cell, required = false) {
  if (!cell) {
    requireContent(!required, 'Missing required text.');
    return '';
  }
  [cell, ...cell.querySelectorAll('*')].forEach((node) => {
    requireContent(SCALAR_TAGS.has(node.tagName), 'Invalid scalar content.');
    checkAttributes(node);
  });
  const value = cell.textContent.trim();
  requireContent(!required || value.length > 0, 'Missing required text.');
  return value;
}

export function choice(cell, allowed, required = false) {
  const value = text(cell, required);
  requireContent(!value || allowed.includes(value), 'Unsupported supplied value.');
  return value || null;
}

export function number(cell, {
  required = false, min = 0, max = Infinity, integer = false,
} = {}) {
  const raw = text(cell, required);
  if (!raw) return null;
  requireContent(/^-?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(raw), 'Invalid numeric content.');
  const value = Number(raw);
  requireContent(Number.isFinite(value) && value >= min && value <= max
    && (!integer || Number.isInteger(value)), 'Invalid supplied number.');
  return value;
}

export function internalUrl(value, doc) {
  const href = value.trim();
  const invalidCharacters = [...href].some((char) => char.charCodeAt(0) <= 32 || char === '\\');
  requireContent(href && href !== '#' && !href.startsWith('//')
    && !invalidCharacters, 'Invalid internal destination.');
  let url;
  try {
    url = new URL(href, doc.baseURI);
  } catch (error) {
    if (!(error instanceof TypeError)) throw error;
    throw new LearningContentError('Invalid internal destination.');
  }
  requireContent(
    ['http:', 'https:'].includes(url.protocol)
    && url.origin === new URL(doc.baseURI).origin && !url.username && !url.password,
    'External or unsafe destination.',
  );
  return href;
}

export function action(cell, doc = cell?.ownerDocument) {
  if (!cell || (!cell.textContent.trim() && !cell.children.length)) return null;
  const anchors = [...cell.querySelectorAll('a')];
  requireContent(anchors.length === 1, 'An action needs one supplied link.');
  const [anchor] = anchors;
  [cell, ...cell.querySelectorAll('*')].forEach((node) => {
    requireContent(SCALAR_TAGS.has(node.tagName) || node.tagName === 'A', 'Invalid action content.');
    checkAttributes(node);
  });
  const label = anchor.textContent.trim();
  const href = internalUrl(anchor.getAttribute('href') || '', doc);
  requireContent(label && label !== href && !/^https?:\/\//i.test(label)
    && cell.textContent.trim() === label, 'Missing descriptive action label.');
  return {
    href, label, cell, anchor,
  };
}

export function image(cell, doc = cell?.ownerDocument) {
  if (!cell) return null;
  const images = [...cell.querySelectorAll('img')];
  if (!images.length && !cell.textContent.trim()) {
    text(cell);
    return null;
  }
  requireContent(images.length === 1 && !cell.textContent.trim(), 'Invalid supplied image.');
  [cell, ...cell.querySelectorAll('*')].forEach((node) => {
    requireContent(['DIV', 'SPAN', 'P', 'PICTURE', 'SOURCE', 'IMG'].includes(node.tagName), 'Invalid image content.');
    checkAttributes(node);
    if (node.getAttribute('srcset')) {
      node.getAttribute('srcset').split(',').forEach((candidate) => {
        internalUrl(candidate.trim().split(/\s+/)[0], doc);
      });
    }
  });
  const [img] = images;
  requireContent(img.hasAttribute('alt'), 'A supplied image needs an explicit alternative.');
  return {
    src: internalUrl(img.getAttribute('src') || '', doc),
    alt: img.getAttribute('alt'),
    cell,
    source: img,
  };
}

function cloneRich(node, doc, skip = null, display = false) {
  if (node === skip) return null;
  if (node.nodeType === 3) {
    if (!display) return doc.createTextNode(node.textContent);
    const raw = node.textContent;
    const leading = raw.match(/^\s*/)?.[0] || '';
    const trailing = raw.match(/\s*$/)?.[0] || '';
    const content = raw.slice(leading.length, raw.length - trailing.length || undefined);
    return doc.createTextNode(`${leading}${cleanDisplayCopy(content, { capitalize: false })}${trailing}`);
  }
  requireContent(node.nodeType === 1 && RICH_TAGS.has(node.tagName), 'Unsupported rich text.');
  checkAttributes(node);
  const copy = el(doc, node.tagName.toLowerCase());
  if (node.tagName === 'A') {
    copy.setAttribute('href', internalUrl(node.getAttribute('href') || '', doc));
    requireContent(node.textContent.trim(), 'Missing link label.');
  }
  [...node.childNodes].forEach((child) => {
    const result = cloneRich(child, doc, skip, display);
    if (result) copy.append(result);
  });
  return instrument(node, copy);
}

export function rich(cell, className = '', { preserveText = false } = {}) {
  if (!cell) return null;
  const container = el(cell.ownerDocument, 'div', className);
  [...cell.childNodes].forEach((node) => {
    container.append(cloneRich(node, cell.ownerDocument, null, !preserveText));
  });
  return instrument(cell, container);
}

export function labels(cell) {
  const raw = text(cell);
  const values = raw ? raw.split(',').map((value) => value.trim()) : [];
  requireContent(values.every(Boolean) && new Set(values).size === values.length, 'Invalid supplied list labels.');
  return values;
}

export function date(cell, required = false) {
  const raw = text(cell, required);
  if (!raw) return null;
  const value = new Date(raw);
  requireContent(/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}\.\d{3}Z)?$/.test(raw)
    && Number.isFinite(value.getTime()), 'Invalid supplied date.');
  requireContent(
    (raw.length === 10 ? value.toISOString().slice(0, 10) : value.toISOString()) === raw,
    'Invalid calendar date.',
  );
  return {
    raw,
    label: new Intl.DateTimeFormat('en', {
      year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
    }).format(value),
  };
}

export function time(doc, value, prefix = '') {
  const node = el(doc, 'time', 'learning-date', `${prefix}${value.label}`);
  node.setAttribute('datetime', value.raw);
  return node;
}

export function learningObject(cell, kind, required = true) {
  const id = text(cell, required);
  if (!id) return null;
  const prefix = kind === 'course' ? 'course:' : 'learningProgram:';
  requireContent(id.startsWith(prefix) && /^[A-Za-z0-9:_-]+$/.test(id)
    && id.length > prefix.length, 'Invalid learning-object reference.');
  return id;
}

export function stateProgress(row, { started = false } = {}) {
  const state = choice(row.state, started ? ['STARTED'] : Object.keys(STATES), started);
  const progress = number(row.progressPercent, { required: started, max: 100 });
  requireContent(progress === null || (
    (!state || state !== 'UNAVAILABLE')
    && (state !== 'ENROLLED' || progress === 0)
    && (state !== 'STARTED' || (progress > 0 && progress < 100))
    && (state !== 'COMPLETED' || progress === 100)
  ), 'State and progress disagree.');
  return { state, progress, progressText: text(row.progressPercent) };
}

export function learningItem(row, fixedKind = null) {
  const kind = fixedKind || choice(row.kind, ['course', 'learningProgram'], true);
  const duration = number(row.durationMinutes, { min: 1, integer: true });
  return {
    source: row,
    kind,
    loId: learningObject(row.loId, kind),
    title: text(row.title, true),
    description: text(row.description),
    category: choice(row.category, CATEGORIES),
    difficulty: choice(row.difficulty, ['Beginner', 'Intermediate', 'Advanced']),
    duration: duration === null ? null : `${text(row.durationMinutes)} min`,
    format: choice(row.deliveryFormat, ['On-Demand', 'VILT', 'Instructor-Led', 'Blended']),
    image: image(row.image),
    action: action(row.action),
  };
}

export function suppliedHeading(cell, tag) {
  requireContent(cell, 'Missing content cell.');
  const headings = [...cell.querySelectorAll(tag)];
  requireContent(headings.length === 1 && headings[0].textContent.trim(), 'Missing supplied section heading.');
  checkAttributes(cell);
  [headings[0], ...headings[0].querySelectorAll('*')].forEach((node) => {
    requireContent(node === headings[0] || SCALAR_TAGS.has(node.tagName), 'Invalid section heading.');
    checkAttributes(node);
  });
  return headings[0];
}

export function namedFacts(cell, fieldLabels) {
  if (!cell) return {};
  const raw = text(cell);
  const paragraphs = [...cell.querySelectorAll('p')];
  const normalize = (value) => value.replace(/\s+/g, '');
  requireContent(
    normalize(raw) === normalize(paragraphs.map((node) => node.textContent).join('')),
    'Facts require named paragraphs.',
  );
  const allowed = new Map(Object.entries(fieldLabels).map(([field, label]) => [`${label}:`, field]));
  const values = {};
  paragraphs.forEach((paragraph) => {
    if (!paragraph.textContent.trim()) return;
    const label = paragraph.querySelector('strong');
    requireContent(label, 'Missing supplied fact label.');
    const key = text(label, true);
    const field = allowed.get(key);
    requireContent(field && !Object.hasOwn(values, field), 'Unknown or duplicate supplied fact.');
    requireContent(paragraph.textContent.trim().startsWith(key), 'Fact label must precede its value.');
    const value = el(cell.ownerDocument, 'div');
    value.append(cloneRich(paragraph, cell.ownerDocument, label));
    values[field] = value;
  });
  return values;
}

export function suppliedActions(cell, maximum = 1, doc = cell?.ownerDocument) {
  if (!cell) return {};
  [cell, ...cell.querySelectorAll('*')].forEach((node) => {
    requireContent(SCALAR_TAGS.has(node.tagName) || node.tagName === 'A', 'Invalid actions cell.');
    checkAttributes(node);
  });
  const anchors = [...cell.querySelectorAll('a')];
  const normalize = (value) => value.replace(/\s+/g, '');
  requireContent(
    anchors.length <= maximum
    && normalize(cell.textContent) === normalize(anchors.map((node) => node.textContent).join('')),
    'Unexpected supplied action content.',
  );
  return Object.fromEntries(anchors.map((anchor, index) => {
    const holder = el(doc, 'div');
    holder.append(cloneRich(anchor, doc));
    return [index === 0 ? 'action' : 'secondaryAction', holder];
  }));
}

function readItem(row, cells, name) {
  if (name === 'learning-stats') {
    const entries = LEARNING_FIELDS[name].map((field, index) => [field, cells[index] || null]);
    return { row, ...Object.fromEntries(entries) };
  }
  const [content, facts, third, actions] = cells;
  const heading = suppliedHeading(content, 'h3');
  const title = el(row.ownerDocument, 'div', '', heading.textContent.trim());
  if (name === 'learning-path') title.textContent = heading.textContent.trim();
  instrument(heading, title);
  const description = el(row.ownerDocument, 'div');
  [...content.childNodes].forEach((node) => {
    const copy = cloneRich(node, row.ownerDocument, heading);
    if (copy) description.append(copy);
  });
  const fieldLabels = Object.fromEntries(
    factFields(name).map((field) => [field, FACT_LABELS[field]]),
  );
  return {
    row,
    [titleField(name)]: title,
    description,
    ...namedFacts(facts, fieldLabels),
    [LEARNING_CELLS[name][2]]: third || null,
    ...suppliedActions(actions, name === 'learning-spotlight' ? 2 : 1),
  };
}

function intro(cell) {
  const supplied = suppliedHeading(cell, 'h2');
  const header = el(cell.ownerDocument, 'header', 'learning-header');
  const heading = el(cell.ownerDocument, 'h2', '', supplied.textContent.trim());
  do {
    headingNumber += 1;
    heading.id = `learning-heading-${headingNumber}`;
  } while (cell.ownerDocument.getElementById(heading.id));
  instrument(supplied, heading);
  header.append(heading);
  [...cell.childNodes].forEach((node) => {
    const copy = cloneRich(node, cell.ownerDocument, supplied);
    if (copy) header.append(copy);
  });
  instrument(cell, header);
  return header;
}

export function decorateLearningBlock(block, name, render) {
  if (decorated.has(block)) return;
  block.classList.add('learning-block');
  try {
    const rows = [...block.children];
    requireContent(rows.every((row) => row.tagName === 'DIV'), 'Invalid authoring rows.');
    requireContent(
      ![...block.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim()),
      'Unexpected content outside authoring rows.',
    );
    const items = rows.slice(1).map((row) => {
      const cells = [...row.children];
      requireContent(
        cells.length > 0 && cells.length <= LEARNING_CELLS[name].length
        && cells.every((cell) => cell.tagName === 'DIV')
        && ![...row.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim()),
        'Invalid authoring cells.',
      );
      return readItem(row, cells, name);
    });
    let header = null;
    let content = null;
    if (items.length) {
      requireContent(rows[0].children.length === 1, 'Invalid introductory row.');
      header = intro(rows[0].children[0]);
      content = render(items, block.ownerDocument);
    }
    block.hidden = !content;
    block.dataset.learningState = content ? 'ready' : 'empty';
    if (content) {
      block.setAttribute('role', 'region');
      block.setAttribute('aria-labelledby', header.querySelector('h2').id);
      block.replaceChildren(header, content);
    } else {
      block.removeAttribute('role');
      block.removeAttribute('aria-labelledby');
      block.replaceChildren();
    }
  } catch (error) {
    if (!(error instanceof LearningContentError)) throw error;
    block.hidden = false;
    block.dataset.learningState = 'invalid';
    block.removeAttribute('role');
    block.removeAttribute('aria-labelledby');
    const notice = el(block.ownerDocument, 'p', 'learning-error', 'This supplied learning section is unavailable.');
    notice.setAttribute('role', 'alert');
    block.replaceChildren(notice);
    // eslint-disable-next-line no-console
    console.warn(`[${name}] ${error.message}`);
  }
  decorated.add(block);
}

export function chip(doc, value, variant = '') {
  return el(doc, 'span', `learning-chip${variant ? ` learning-chip-${variant}` : ''}`, value);
}

export function appendState(doc, target, state) {
  if (state) {
    target.dataset.learningStatus = state;
    target.append(chip(doc, STATES[state], state.toLowerCase()));
  }
}

export function appendProgress(doc, target, value, raw, label, state = null) {
  if (value === null) {
    target.append(el(doc, 'p', 'learning-unavailable', 'Progress unavailable'));
    return;
  }
  const group = el(doc, 'div', 'learning-progress');
  group.append(el(doc, 'p', 'learning-progress-value', `${raw}% complete`));
  const bar = el(doc, 'progress');
  bar.setAttribute('max', '100');
  bar.setAttribute('value', raw);
  bar.setAttribute('aria-label', label);
  bar.setAttribute('aria-valuetext', `${raw}% complete`);
  if (state === 'COMPLETED') bar.classList.add('learning-progress-completed');
  group.append(bar);
  target.append(group);
}

export function appendActions(doc, target, title, actions, { preserveText = false } = {}) {
  const available = actions.filter(({ link }) => link !== null);
  if (!available.length) return;
  const group = el(doc, 'div', 'learning-actions');
  available.forEach(({ link, variant = 'secondary' }) => {
    const anchor = el(doc, 'a', `button ${variant}`, link.label);
    if (preserveText) anchor.textContent = link.label;
    anchor.setAttribute('href', link.href);
    anchor.setAttribute('aria-label', `${link.label}: ${title}`);
    instrument(link.cell, anchor);
    instrument(link.anchor, anchor);
    group.append(anchor);
  });
  target.append(group);
}

export function basicCard(doc, item, { preserveText = false } = {}) {
  const article = el(doc, 'article', 'learning-card');
  article.dataset.learningItem = 'true';
  if (item.loId) article.dataset.loId = item.loId;
  moveInstrumentation(item.source.row, article);
  const body = el(doc, 'div', 'learning-card-body');
  const title = el(doc, 'h3', 'learning-card-title', item.title);
  if (preserveText) title.textContent = item.title;
  instrument(item.source.title || item.source.skill || item.source.category, title);
  body.append(title);
  if (item.description) {
    const description = el(doc, 'p', 'learning-description', item.description);
    if (preserveText) description.textContent = item.description;
    body.append(instrument(item.source.description, description));
  }
  article.append(body);
  return { article, body };
}

export function appendImage(doc, article, supplied) {
  if (!supplied) return null;
  const figure = el(doc, 'figure', 'learning-media');
  const img = el(doc, 'img');
  img.setAttribute('alt', supplied.alt);
  img.setAttribute('loading', 'lazy');
  img.setAttribute('decoding', 'async');
  img.addEventListener('error', () => {
    article.classList.remove('learning-has-media');
    article.dataset.imageState = 'unavailable';
    figure.remove();
    // eslint-disable-next-line no-console
    console.warn('[learning-blocks] Supplied image is unavailable.');
  }, { once: true });
  img.setAttribute('src', supplied.src);
  instrument(supplied.source, img);
  instrument(supplied.cell, figure);
  figure.append(img);
  article.classList.add('learning-has-media');
  article.prepend(figure);
  return figure;
}

export function learningCard(doc, item) {
  const { article, body } = basicCard(doc, item);
  body.prepend(chip(doc, item.kind === 'course' ? 'Course' : 'Learning program'));
  const facts = [
    item.category, item.difficulty, item.duration, item.format,
  ].filter((value) => value);
  if (facts.length) {
    const metadata = el(doc, 'ul', 'learning-meta');
    facts.forEach((value) => metadata.append(el(doc, 'li', '', value)));
    body.append(metadata);
  }
  return { article, body, media: appendImage(doc, article, item.image) };
}

export function cardList(doc, items, render) {
  const list = el(doc, 'ul', 'learning-content learning-grid');
  items.forEach((item) => {
    const li = el(doc, 'li');
    li.append(render(item));
    list.append(li);
  });
  return list;
}
