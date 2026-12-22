import { requireContent } from './learning-block-utils.js';

export const COURSE_OUTLINE = 'cohort-course-outline';
const META = {
  schemaVersion: 'Outline schema version',
  source: 'Source',
  demoOnly: 'Demo only',
  status: 'Outline status',
  reason: 'Outline reason',
};
const PROVENANCE = { sourceVersion: 'Source version', sourceRecordId: 'Snapshot ID', asOf: 'Snapshot date' };
const CONTEXT = {
  id: 'Context ID',
  kind: 'Context kind',
  loId: 'Learning object ID',
  instanceId: 'Instance ID',
  title: 'Context title',
  startDate: 'Start date',
  endDate: 'End date',
};
const BINDING = {
  learnerId: 'Learner ID',
  enrollmentId: 'Enrollment ID',
  membershipId: 'Membership ID',
  contextId: 'Binding context ID',
  instanceId: 'Binding instance ID',
};
const CURRICULUM = {
  id: 'Curriculum ID',
  contextId: 'Curriculum context ID',
  instanceId: 'Curriculum instance ID',
  title: 'Curriculum title',
};
const COMMON = {
  status: 'State', sourceStatus: 'Source state', statusLabel: 'State label', progressPercent: 'Progress (%)',
};
const EVIDENCE = {
  basis: 'Progress basis',
  sourceRecordId: 'Progress source ID',
  ruleId: 'Progress rule ID',
  unknownReason: 'Progress unknown reason',
};
const SECTION = { id: 'Section ID', curriculumId: 'Parent curriculum ID', order: 'Order' };
const ITEM = {
  id: 'Item ID',
  sectionId: 'Parent section ID',
  order: 'Order',
  kind: 'Item kind',
  loId: 'Learning object ID',
  loRelation: 'Learning object relation',
  durationMinutes: 'Duration (minutes)',
  access: 'Access',
  sourceAccess: 'Source access',
  accessLabel: 'Access label',
};
const STATES = { NOT_STARTED: 'Not started', IN_PROGRESS: 'In progress', COMPLETED: 'Completed' };
const ACCESS = { AVAILABLE: 'Available', LOCKED: 'Locked', NOT_AVAILABLE: 'Not available' };
const NUMBERS = new Set(['schemaVersion', 'sourceVersion', 'progressPercent', 'order', 'durationMinutes']);

function elements(node, tag, count) {
  requireContent(node?.tagName === tag && [...node.childNodes].every((child) => child.nodeType === 1
    || (child.nodeType === 3 && !child.textContent.trim())), 'Invalid outline row structure.');
  const children = [...node.children];
  if (count !== undefined) requireContent(children.length === count && children.every((child) => child.tagName === 'DIV'), 'Outline rows require exactly four DIV cells.');
  return children;
}

function plain(node) {
  requireContent([...node.childNodes].every((child) => child.nodeType === 3), 'Outline scalar content must be plain text.');
  return node.textContent;
}

function tree(node, block, raw, depth = 0) {
  if (node.nodeType === 3) return;
  requireContent(
    node.nodeType === 1 && depth <= 8
    && ['DIV', 'H2', 'H3', 'H4', 'P', 'STRONG', 'UL', 'LI'].includes(node.tagName),
    'Outline contains unexpected markup; media and actions are not approved for this preview.',
  );
  const attributes = [...node.attributes];
  if (node === block) {
    const classes = node.className.split(/\s+/).filter(Boolean);
    requireContent(
      classes.includes(COURSE_OUTLINE)
      && (raw ? node.className === COURSE_OUTLINE : new Set(classes).size === classes.length)
      && classes.every((name) => name === COURSE_OUTLINE || (!raw && name === 'block'))
      && attributes.every(({ name }) => name === 'class'
        || (!raw && ['data-block-name', 'data-block-status'].includes(name))),
      'Unexpected outline root attributes.',
    );
    if (node.hasAttribute('data-block-name')) requireContent(node.dataset.blockName === COURSE_OUTLINE, 'Wrong registered outline name.');
    if (node.hasAttribute('data-block-status')) requireContent(['initialized', 'loading'].includes(node.dataset.blockStatus), 'Unexpected EDS loading state.');
  } else requireContent(attributes.length === 0, 'Outline raw content cannot supply attributes.');
  [...node.childNodes].forEach((child) => tree(child, block, raw, depth + 1));
}

function content(cell, level) {
  const children = elements(cell, 'DIV');
  requireContent(
    (children.length === 1 || children.length === 2)
    && children[0].tagName === `H${level}` && (!children[1] || children[1].tagName === 'P'),
    'Incorrect outline heading or description structure.',
  );
  return { title: plain(children[0]), description: children[1] ? plain(children[1]) : null };
}

function facts(cell) {
  const values = new Map();
  elements(cell, 'DIV').forEach((p) => {
    requireContent(p.tagName === 'P' && p.childNodes[0]?.tagName === 'STRONG', 'Outline facts require named paragraphs.');
    const [label, ...rest] = [...p.childNodes];
    requireContent(label?.tagName === 'STRONG' && rest.every((node) => node.nodeType === 3), 'Invalid outline fact value.');
    const key = plain(label);
    requireContent(key.endsWith(':') && !values.has(key.slice(0, -1)), 'Unknown or duplicate outline fact.');
    const value = rest.map((node) => node.textContent).join('');
    requireContent(value === '' || value.startsWith(' '), 'Outline fact separator is missing.');
    values.set(key.slice(0, -1), value === '' ? null : value.slice(1));
  });
  return values;
}

function take(values, label) {
  requireContent(values.has(label), `Missing outline fact: ${label}.`);
  const value = values.get(label);
  values.delete(label);
  return value;
}

function numeric(raw) {
  if (raw === null) return null;
  requireContent(typeof raw === 'string' && /^-?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)
    && Number.isFinite(Number(raw)), 'Invalid outline numeric value.');
  return Number(raw);
}

function group(values, labels) {
  return Object.fromEntries(Object.entries(labels).map(([field, label]) => {
    const value = take(values, label);
    return [field, NUMBERS.has(field) ? numeric(value) : value];
  }));
}

function flag(values, label) {
  const value = take(values, label);
  requireContent(value === 'true' || value === 'false', 'Outline availability must be exact boolean text.');
  return value === 'true';
}

function common(values) {
  return { ...group(values, COMMON), progressEvidence: group(values, EVIDENCE) };
}

function references(cell) {
  const children = elements(cell, 'DIV');
  if (!children.length) return [];
  requireContent(children.length === 1 && children[0].tagName === 'UL', 'Outline children require an explicit ID list.');
  const items = elements(children[0], 'UL');
  requireContent(items.length > 0 && items.every((item) => item.tagName === 'LI'), 'Invalid outline child list.');
  return items.map(plain);
}

function supplied(value, nullable = false) {
  requireContent(
    (nullable && value === null) || (typeof value === 'string' && value.trim()
    && value.length <= 2000 && !/https?:\/\/|access_token|cp_oauth_jwt|bearer\s/i.test(value)),
    'Invalid supplied outline text.',
  );
}

function identity(value, prefix) {
  requireContent(typeof value === 'string' && value.length <= 200 && /^[A-Za-z0-9:_-]+$/.test(value)
    && value.startsWith(prefix) && value.length > prefix.length, 'Invalid stable outline ID.');
}

function learningObject(value) {
  requireContent(typeof value === 'string' && /^(course|learningProgram):[A-Za-z0-9_-]+$/.test(value), 'Invalid outline learning-object ID.');
}

function date(value) {
  if (value === null) return;
  requireContent(typeof value === 'string' && /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}\.\d{3}Z)?$/.test(value), 'Invalid outline date.');
  const parsed = new Date(value);
  requireContent(Number.isFinite(parsed.getTime())
    && (value.length === 10 ? parsed.toISOString().slice(0, 10) : parsed.toISOString()) === value, 'Invalid outline calendar date.');
}

function completion(record, id, program = false) {
  requireContent(record.status === null || Object.hasOwn(STATES, record.status), 'Unknown outline completion status.');
  const progress = record.progressPercent;
  requireContent(progress === null || (Number.isFinite(progress) && progress >= 0 && progress <= 100
    && (record.status !== 'NOT_STARTED' || progress === 0)
    && (record.status !== 'IN_PROGRESS' || (progress > 0 && progress < 100))
    && (record.status !== 'COMPLETED' || progress === 100)), 'Outline status and supplied progress disagree.');
  const mapping = { ENROLLED: 'NOT_STARTED', STARTED: 'IN_PROGRESS', COMPLETED: 'COMPLETED' };
  let sourceMatches = record.sourceStatus === record.status;
  if (program) {
    sourceMatches = record.sourceStatus === null ? record.status === null
      : Object.hasOwn(mapping, record.sourceStatus)
        && mapping[record.sourceStatus] === record.status;
  }
  requireContent(record.statusLabel === (record.status === null ? null : STATES[record.status])
    && sourceMatches, 'Outline source status or label is inconsistent.');
  const evidence = record.progressEvidence;
  requireContent(
    progress === null
      ? evidence.basis === 'unavailable' && evidence.sourceRecordId === null && evidence.ruleId === null
      && ['not_supplied', 'source_null', 'not_supported', 'no_completion_evidence'].includes(evidence.unknownReason)
      : evidence.sourceRecordId === id && evidence.unknownReason === null
      && ((evidence.basis === 'supplied' && evidence.ruleId === null)
        || (program && evidence.basis === 'approved-derived' && evidence.ruleId === 'course-progress-mean-v1')),
    'Outline progress must preserve its own evidence, not parent or child values.',
  );
}

function validate(data) {
  requireContent(data.schemaVersion === 1 && data.demoOnly === true && data.source === 'synthetic-demo'
    && ['ready', 'empty', 'unavailable'].includes(data.status), 'Invalid outline schema/source/status.');
  supplied(data.heading);
  requireContent(
    data.status === 'ready' ? data.reason === null && data.message === null : data.message !== null,
    'Outline status requires its truthful message.',
  );
  if (data.status !== 'ready') supplied(data.message);
  requireContent(data.status !== 'empty' || ['no_program_enrollment', 'no_curriculum_sections'].includes(data.reason), 'Invalid empty outline reason.');
  requireContent(
    data.status !== 'unavailable' || ['program_instance_selection_required', 'program_membership_unavailable',
      'program_evidence_unavailable', 'program_member_activity_unavailable', 'curriculum_assignment_unavailable'].includes(data.reason),
    'Invalid unavailable outline reason.',
  );
  requireContent(data.provenance?.sourceVersion === 1, 'Outline provenance is required.');
  identity(data.provenance.sourceRecordId, 'curriculumDataset:synthetic:');
  date(data.provenance.asOf);
  requireContent((data.context === null) === (data.binding === null), 'Outline context and binding must resolve together.');
  if (data.context !== null) {
    const { context } = data;
    const { binding } = data;
    learningObject(context.id);
    requireContent(
      context.kind === 'learningProgram' && context.id.startsWith('learningProgram:') && context.loId === context.id,
      'A program cannot be renamed to a cohort.',
    );
    supplied(context.title);
    requireContent(/^DEMO_USER_(?:[0-9]{3}|01[1-4]_1)$/.test(binding.learnerId) && binding.enrollmentId === `${binding.learnerId}/${context.id}`
      && binding.contextId === context.id && binding.instanceId === context.instanceId && binding.membershipId === null, 'Incorrect canonical outline binding.');
    if (context.instanceId !== null) identity(context.instanceId, 'programInstance:synthetic:');
    date(context.startDate);
    date(context.endDate);
    requireContent(context.startDate === null || context.endDate === null || Date.parse(context.startDate) <= Date.parse(context.endDate), 'Contradictory outline dates.');
    completion(context, binding.enrollmentId, true);
  }
  if (data.curriculum === null) {
    requireContent(data.status === 'unavailable' || (data.status === 'empty' && data.reason === 'no_program_enrollment'
      && data.context === null), 'Ready outline requires a curriculum.');
    return;
  }
  requireContent(data.context?.instanceId && data.status !== 'unavailable'
    && data.curriculum.contextId === data.context.id && data.curriculum.instanceId === data.context.instanceId, 'Incorrect curriculum instance parent.');
  identity(data.curriculum.id, 'curriculum:synthetic:');
  supplied(data.curriculum.title);
  requireContent(data.status === 'ready' ? data.curriculum.sections.length > 0
    : data.reason === 'no_curriculum_sections' && data.curriculum.sections.length === 0, 'Outline state contradicts its section count.');
  const ids = new Set([data.curriculum.id]);
  const loIds = new Set();
  const id = (value, prefix) => {
    identity(value, prefix);
    requireContent(!ids.has(value), 'Duplicate outline source ID.');
    ids.add(value);
  };
  const order = (records) => {
    let previous = -1;
    records.forEach((record) => {
      requireContent(Number.isSafeInteger(record.order) && record.order >= 0 && record.order > previous, 'Duplicate or invalid outline source order.');
      previous = record.order;
    });
  };
  order(data.curriculum.sections);
  data.curriculum.sections.forEach((section) => {
    id(section.id, 'section:synthetic:');
    requireContent(section.curriculumId === data.curriculum.id, 'Incorrect section parent.');
    supplied(section.title);
    supplied(section.description, true);
    completion(section, section.id);
    if (section.lessons === null) return;
    order(section.lessons);
    section.lessons.forEach((item) => {
      id(item.id, 'item:synthetic:');
      requireContent(item.sectionId === section.id && ['course', 'module', 'lesson', 'activity'].includes(item.kind), 'Incorrect outline item parent or kind.');
      supplied(item.title);
      supplied(item.description, true);
      completion(item, item.id);
      requireContent((item.loId === null) === (item.loRelation === null), 'Missing learning-object association.');
      if (item.loId !== null) {
        learningObject(item.loId);
        requireContent(['identity', 'container', 'related'].includes(item.loRelation) && !loIds.has(item.loId), 'Invalid or duplicated learning-object association.');
        loIds.add(item.loId);
      }
      requireContent(item.loRelation !== 'identity' || (item.kind === 'course' && item.loId.startsWith('course:')), 'Invalid course identity.');
      requireContent(item.kind !== 'course' || item.loRelation === 'identity', 'Course items require explicit identity.');
      requireContent(item.durationMinutes === null || (Number.isSafeInteger(item.durationMinutes) && item.durationMinutes > 0), 'Invalid item duration.');
      requireContent(item.access === null || Object.hasOwn(ACCESS, item.access), 'Unknown item access.');
      requireContent(item.sourceAccess === item.access && item.accessLabel === (item.access === null ? null : ACCESS[item.access]), 'Incorrect item access facts.');
    });
  });
}

export function readCourseOutline(block, { raw = false } = {}) {
  tree(block, block, raw);
  const rows = elements(block, 'DIV');
  requireContent(rows.length > 0, 'Outline header is missing.');
  const header = elements(rows[0], 'DIV', 4);
  const body = content(header[0], 2);
  const headerValues = facts(header[1]);
  requireContent(take(headerValues, 'Row kind') === 'header', 'Outline header must be first.');
  const data = { ...group(headerValues, META), heading: body.title, message: body.description };
  requireContent(data.demoOnly === 'true' || data.demoOnly === 'false', 'Invalid preview marker.');
  data.demoOnly = data.demoOnly === 'true';
  [['provenance', 'Provenance available', PROVENANCE], ['context', 'Context available', CONTEXT],
    ['binding', 'Binding available', BINDING], ['curriculum', 'Curriculum available', CURRICULUM]]
    .forEach(([field, label, labels]) => {
      data[field] = flag(headerValues, label) ? group(headerValues, labels) : null;
    });
  if (data.context !== null) Object.assign(data.context, common(headerValues), { action: null });
  requireContent(headerValues.size === 0, 'Unexpected header facts.');
  elements(header[3], 'DIV', 0);
  const sections = references(header[2]);
  requireContent(data.curriculum !== null || sections.length === 0, 'Unavailable curriculum cannot have sections.');
  if (data.curriculum !== null) data.curriculum.sections = [];
  let index = 1;
  sections.forEach((sectionId) => {
    const sectionCells = elements(rows[index], 'DIV', 4);
    index += 1;
    const sectionValues = facts(sectionCells[1]);
    requireContent(take(sectionValues, 'Row kind') === 'section', 'Expected an outline section row.');
    const section = { ...group(sectionValues, SECTION), ...content(sectionCells[0], 3) };
    requireContent(section.id === sectionId, 'Section differs from its declared child reference.');
    const available = flag(sectionValues, 'Lessons available');
    Object.assign(section, common(sectionValues));
    requireContent(sectionValues.size === 0, 'Unexpected section facts.');
    elements(sectionCells[3], 'DIV', 0);
    const items = references(sectionCells[2]);
    requireContent(available || items.length === 0, 'Unavailable child detail cannot contain items.');
    section.lessons = available ? [] : null;
    items.forEach((itemId) => {
      const itemCells = elements(rows[index], 'DIV', 4);
      index += 1;
      const itemValues = facts(itemCells[1]);
      requireContent(take(itemValues, 'Row kind') === 'lesson', 'Expected an outline item row.');
      const item = {
        ...group(itemValues, ITEM),
        ...content(itemCells[0], 4),
        ...common(itemValues),
        action: null,
      };
      requireContent(item.id === itemId && item.sectionId === section.id
        && itemValues.size === 0, 'Incorrect item reference or facts.');
      elements(itemCells[2], 'DIV', 0);
      elements(itemCells[3], 'DIV', 0);
      section.lessons.push(item);
    });
    data.curriculum.sections.push(section);
  });
  requireContent(index === rows.length, 'Extra, missing or reordered outline rows.');
  validate(data);
  return data;
}
