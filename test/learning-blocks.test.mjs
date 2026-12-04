/* eslint-env node */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { afterEach, mock, test } from 'node:test';
import spotlight from '../blocks/learning-spotlight/learning-spotlight.js';
import stats from '../blocks/learning-stats/learning-stats.js';
import continued from '../blocks/continue-learning/continue-learning.js';
import recommended from '../blocks/recommended-learning/recommended-learning.js';
import path from '../blocks/learning-path/learning-path.js';
import skills from '../blocks/skills-development/skills-development.js';
import categories from '../blocks/explore-categories/explore-categories.js';
import achievements from '../blocks/achievements/achievements.js';
import { LEARNING_BLOCKS } from '../scripts/learning-blocks.js';
import { LEARNING_CELLS } from '../scripts/learning-block-utils.js';
import {
  course, program, validRecords, minimalRecords,
} from './fixtures/learning-records.js';
import {
  createDocument, fixtureCell, rawBlock, snapshot,
} from './helpers/learning-dom.js';

const decorators = {
  'learning-spotlight': spotlight,
  'learning-stats': stats,
  'continue-learning': continued,
  'recommended-learning': recommended,
  'learning-path': path,
  'skills-development': skills,
  'explore-categories': categories,
  achievements,
};
afterEach(() => mock.restoreAll());

function decorate(name, records = validRecords(name)) {
  const block = rawBlock(name, records);
  decorators[name](block);
  return block;
}

function invalid(name, records) {
  const warning = mock.method(console, 'warn', () => undefined);
  const block = decorate(name, records);
  assert.equal(block.dataset.learningState, 'invalid');
  assert.equal(block.querySelectorAll('[role="alert"]').length, 1);
  assert.equal(block.querySelectorAll('[data-learning-item]').length, 0);
  assert.ok(warning.mock.calls.length);
  return block;
}

LEARNING_BLOCKS.forEach((name) => {
  test(`${name}: supplied items decorate with a labeled region and semantic content`, () => {
    const block = decorate(name);
    assert.equal(block.dataset.learningState, 'ready');
    assert.equal(block.hidden, false);
    assert.equal(block.getAttribute('role'), 'region');
    assert.equal(block.querySelectorAll('h2').length, 1);
    assert.equal(block.querySelector('h2').id, block.getAttribute('aria-labelledby'));
    assert.equal(block.querySelectorAll('[data-learning-item]').length, validRecords(name).length);
    assert.equal(block.querySelectorAll('h1').length, 0);
  });

  test(`${name}: repeated decoration neither duplicates output nor adds listeners`, () => {
    const block = decorate(name);
    const first = snapshot(block);
    decorators[name](block);
    assert.deepEqual(snapshot(block), first);
  });

  test(`${name}: omitted optional fields produce no invented images, URLs or dates`, () => {
    const block = decorate(name, minimalRecords(name));
    assert.equal(block.dataset.learningState, 'ready');
    assert.equal(block.querySelectorAll('img').length, 0);
    assert.equal(block.querySelectorAll('a').length, 0);
    assert.equal(block.querySelectorAll('time').length, 0);
    assert.doesNotMatch(block.textContent, /undefined|NaN|Beginner|Welcome/);
  });

  test(`${name}: true empty content is hidden without sample learning data`, () => {
    [rawBlock(name, []), createDocument().createElement('div')].forEach((block) => {
      decorators[name](block);
      assert.equal(block.dataset.learningState, 'empty');
      assert.equal(block.hidden, true);
      assert.equal(block.children.length, 0);
    });
  });

  test(`${name}: extra authoring cells are rejected locally rather than silently discarded`, () => {
    const warning = mock.method(console, 'warn', () => undefined);
    const block = rawBlock(name, validRecords(name));
    block.children[1].append(fixtureCell(block.ownerDocument, 'Unexpected field'));
    assert.doesNotThrow(() => decorators[name](block));
    assert.equal(block.dataset.learningState, 'invalid');
    assert.ok(warning.mock.calls.length);
  });

  test(`${name}: authoring definition, item order and field collapse match the DOM contract`, () => {
    const model = JSON.parse(readFileSync(new URL(`../blocks/${name}/_${name}.json`, import.meta.url)));
    const definition = model.definitions.find((item) => item.id === name).plugins.xwalk.page;
    assert.equal(definition.resourceType, 'core/franklin/components/block/v1/block');
    assert.equal(definition.template.model, 'learning-intro');
    assert.deepEqual(model.filters[0].components, [`${name}-item`]);
    const { fields } = model.models[0];
    const names = new Set(fields.map((field) => field.name));
    const collapsed = fields.map((field) => field.name)
      .filter((field) => !['Alt', 'Text', 'Title', 'Type', 'MimeType'].some((suffix) => field.endsWith(suffix) && names.has(field.slice(0, -suffix.length))));
    const physical = [...new Set(collapsed.map((field) => field.split('_')[0]))];
    assert.ok(physical.length <= 4);
    assert.deepEqual(physical, LEARNING_CELLS[name]);
  });
});

test('Spotlight preserves program identity and rejects multiple featured records', () => {
  const block = decorate('learning-spotlight', [program]);
  assert.match(block.textContent, /Learning program/);
  assert.equal(block.querySelector('[data-learning-item]').dataset.loId, program.loId);
  invalid('learning-spotlight', [course, program]);
});

test('stats preserve explicit zero, fractional recorded hours and unavailable as distinct values', () => {
  const block = decorate('learning-stats');
  assert.equal(block.querySelector('[data-metric="completed-programs"]').querySelector('dd').textContent, '0');
  assert.equal(block.querySelector('[data-metric="active-programs"]').querySelector('dd').textContent, 'Unavailable');
  assert.equal(block.querySelector('[data-metric="recorded-learning-hours"]').querySelector('dd').textContent, '5.83');
  assert.equal(block.querySelectorAll('progress').length, 0);
});

['NaN', 'Infinity', '-1', 'null', 'true', '2.5'].forEach((value) => {
  test(`stats reject invalid count ${value} rather than repairing it`, () => {
    invalid('learning-stats', [{ metric: 'enrolled-courses', label: 'Enrolled courses', value }]);
  });
});

test('stats reject unsupported or duplicated metric domains', () => {
  invalid('learning-stats', [{ metric: 'inferred-skills', label: 'Skills', value: 3 }]);
  const [record] = validRecords('learning-stats');
  invalid('learning-stats', [record, record]);
});

[
  { state: 'ENROLLED', progressPercent: 0 },
  { state: 'COMPLETED', progressPercent: 100 },
  { state: 'STARTED', progressPercent: 0 },
  { state: 'STARTED', progressPercent: 100 },
  { state: 'STARTED', progressPercent: null },
  { state: 'STARTED', progressPercent: -4 },
  { state: 'STARTED', progressPercent: 'Infinity' },
  { loId: program.loId },
].forEach((change) => {
  test(`Continue Learning rejects incompatible source ${JSON.stringify(change)}`, () => {
    invalid('continue-learning', [{ ...course, ...change }]);
  });
});

test('course progress is exact, named, not rounded and never inferred from title metadata', () => {
  const block = decorate('continue-learning', [{ ...course, progressPercent: '40.125' }]);
  const progress = block.querySelector('progress');
  assert.equal(progress.getAttribute('value'), '40.125');
  assert.equal(progress.getAttribute('max'), '100');
  assert.equal(progress.getAttribute('aria-label'), `Learning progress for ${course.title}`);
  assert.match(block.textContent, /40\.125% complete/);
  const legacy = decorate('continue-learning', [validRecords('continue-learning')[1]]);
  assert.equal(legacy.querySelectorAll('.learning-meta').length, 0);
  assert.match(legacy.textContent, /In progress/);
});

test('recommendations preserve source order, exact course/program types, reason and skills only when supplied', () => {
  const items = validRecords('recommended-learning');
  const block = decorate('recommended-learning', items);
  assert.deepEqual(block.querySelectorAll('h3').map((node) => node.textContent), items.map((item) => item.title));
  assert.match(block.textContent, /Learning program/);
  assert.match(block.textContent, /Explicit contract-test selection/);
  assert.match(block.textContent, /React components/);
  assert.equal(block.querySelectorAll('progress').length, 0);
  const minimal = decorate('recommended-learning', minimalRecords('recommended-learning'));
  assert.doesNotMatch(minimal.textContent, /Recommendation context|recommended because|Enrolled/);
});

test('course/program ID prefixes are not reinterpreted', () => {
  invalid('recommended-learning', [{ ...course, loId: program.loId }]);
  invalid('learning-spotlight', [{ ...program, loId: course.loId }]);
});

['#preview-target', '/learning-blocks#preview-target', './learning-blocks#preview-target', 'http://localhost:3000/learning-blocks#preview-target'].forEach((href) => {
  test(`navigation keeps the supplied valid destination ${href}`, () => {
    const block = decorate('recommended-learning', [{ ...course, action: { href, label: 'View supplied learning' } }]);
    const anchor = block.querySelector('a');
    assert.equal(anchor.getAttribute('href'), href);
    assert.equal(anchor.getAttribute('aria-label'), `View supplied learning: ${course.title}`);
  });
});

// eslint-disable-next-line no-script-url -- Deliberately invalid fixture, never executed.
['#', '', 'javascript:alert(1)', 'data:text/html,test', '//external.test/course', 'https://external.test/course', 'http://user:pass@localhost:3000/course', '/bad\\path'].forEach((href) => {
  test(`unsafe or placeholder navigation is rejected (${href || 'empty'})`, () => {
    invalid('recommended-learning', [{ ...course, action: { href, label: 'View supplied learning' } }]);
  });
});

test('a bare destination or missing action label does not become an invented CTA', () => {
  invalid('recommended-learning', [{ ...course, action: { href: '/learning-blocks', label: '/learning-blocks' } }]);
  invalid('recommended-learning', [{ ...course, action: { href: '/learning-blocks', label: '' } }]);
});

test('path sequence stays supplied even when nonalphabetical and overall progress is not averaged', () => {
  const records = validRecords('learning-path');
  const block = decorate('learning-path', [{ ...records[0], progressPercent: '17.125' }, records[4], records[1]]);
  assert.deepEqual(
    block.querySelector('ol').querySelectorAll('h3').map((node) => node.textContent),
    [records[4].title, records[1].title],
  );
  assert.equal(block.querySelector('.learning-path-summary').querySelector('progress').getAttribute('value'), '17.125');
  assert.doesNotMatch(block.textContent, /Locked|Supplied prerequisites/);
});

test('path keeps explicit enrolled zero, completed, unavailable, locked and missing progress distinct', () => {
  const items = [
    {
      kind: 'course', loId: course.loId, title: course.title, state: 'ENROLLED', progressPercent: 0,
    },
    {
      kind: 'course', loId: 'course:demo-v2-web-dom-events', title: 'Demo: DOM Events and Interface State', state: 'COMPLETED',
    },
    { kind: 'module', title: 'Supplied module contract fixture', state: 'UNAVAILABLE' },
    { kind: 'milestone', title: 'Explicit milestone contract fixture', access: 'LOCKED' },
  ];
  const block = decorate('learning-path', items);
  assert.equal(block.querySelectorAll('progress').length, 1);
  assert.equal(block.querySelector('progress').getAttribute('value'), '0');
  ['Enrolled (not started)', 'Completed', 'Unavailable', 'Locked', 'Milestone', 'Progress unavailable'].forEach((label) => assert.ok(block.textContent.includes(label)));
  assert.equal(block.querySelectorAll('a').length, 0);
  assert.doesNotMatch(block.textContent, /100%/);
});

test('path rejects contradictory states, misplaced summaries and invented catalog milestone IDs', () => {
  const [summary, step] = validRecords('learning-path');
  invalid('learning-path', [summary, { ...step, state: 'STARTED', progressPercent: 100 }]);
  invalid('learning-path', [step, summary]);
  invalid('learning-path', [summary, summary, step]);
  invalid('learning-path', [{ ...step, kind: 'milestone' }]);
  invalid('learning-path', [{ ...step, access: 'LOCKED', action: { href: '#preview-target', label: 'Resume' } }]);
});

test('a program summary without actual steps is empty, not an invented path', () => {
  const block = decorate('learning-path', [validRecords('learning-path')[0]]);
  assert.equal(block.dataset.learningState, 'empty');
  assert.equal(block.querySelectorAll('progress').length, 0);
});

test('skills distinguish declarations/interests/targets/assessments and keep null unassessed', () => {
  const block = decorate('skills-development');
  ['Declared skill', 'Learning interest', 'Learning target', 'Assessment-backed practice', 'Not assessed', 'Applied practice'].forEach((label) => assert.ok(block.textContent.includes(label)));
  assert.equal(block.querySelectorAll('meter').length, 1);
  assert.equal(block.querySelectorAll('progress').length, 0);
  assert.match(block.textContent, /not an official qualification/);
  assert.equal(block.querySelector('time').getAttribute('datetime'), '2026-10-17T18:00:00.000Z');
});

test('skills keep explicit zero assessment and the supplied label without scoring or mapping', () => {
  const [record] = validRecords('skills-development');
  const block = decorate('skills-development', [{ ...record, score: 0, practiceLabel: 'Supplied practice label' }]);
  assert.equal(block.querySelector('meter').getAttribute('value'), '0');
  assert.match(block.textContent, /0 \/ 100/);
  assert.match(block.textContent, /Supplied practice label/);
  assert.doesNotMatch(block.textContent, /Foundation practice|Advanced practice/);
});

test('completion evidence never creates proficiency and unavailable assessments have no meter', () => {
  ['COURSE_COMPLETION', 'ASSESSMENT'].forEach((evidence) => {
    const block = decorate('skills-development', [{ skill: 'React components', evidence }]);
    assert.equal(block.querySelectorAll('meter').length, 0);
    assert.match(block.textContent, evidence === 'ASSESSMENT' ? /Assessment unavailable/ : /Not assessed/);
  });
});

[
  { scoreScale: '' }, { practiceLabel: '' }, { assessedAt: '2026-02-31' },
  { score: 101 }, { score: -1 }, { provenance: 'official-exam' }, { evidence: ['GOAL'] },
].forEach((change) => {
  test(`skills reject partial, unsupported or invalid evidence ${JSON.stringify(change)}`, () => {
    invalid('skills-development', [{ ...validRecords('skills-development')[0], ...change }]);
  });
});

test('categories accept exactly the supplied taxonomy/counts and do not invent navigation or images', () => {
  const block = decorate('explore-categories');
  assert.equal(block.querySelectorAll('h3').length, 7);
  assert.equal(block.querySelectorAll('a').length, 0);
  assert.equal(block.querySelectorAll('img').length, 0);
  assert.match(block.textContent, /70 courses/);
  const missing = decorate('explore-categories', [{ category: 'Technology' }]);
  assert.doesNotMatch(missing.textContent, /courses/);
  const zero = decorate('explore-categories', [{ category: 'Technology', courseCount: 0 }]);
  assert.match(zero.textContent, /0 courses/);
  invalid('explore-categories', [{ category: 'Uncategorized' }]);
  invalid('explore-categories', [{ category: 'Technology' }, { category: 'Technology' }]);
});

test('achievements render only explicit awards, exact dates and nonofficial internal certificate evidence', () => {
  const block = decorate('achievements');
  assert.equal(block.querySelectorAll('article').length, 2);
  assert.equal(block.querySelectorAll('time').length, 2);
  assert.equal(block.querySelector('time').textContent, 'Awarded Sep 12, 2026');
  assert.match(block.textContent, /Not an official credential/);
  assert.match(block.textContent, /Certificate unavailable/);
  assert.match(block.textContent, /certificate:DEMO_USER_004:python-sequence/);
  assert.equal(block.querySelectorAll('a').length, 0);
  assert.doesNotMatch(block.textContent, /Download/);
});

test('unsupported certificate claims, missing internal evidence and noncompleted award relations are invalid', () => {
  const [record, internal] = validRecords('achievements');
  invalid('achievements', [{ ...record, state: 'STARTED' }]);
  invalid('achievements', [{ ...record, type: 'PROGRAM_COMPLETION' }]);
  invalid('achievements', [{ ...record, certificateStatus: 'OFFICIAL_CERTIFICATE' }]);
  invalid('achievements', [{ ...internal, certificateId: '' }]);
  invalid('achievements', [{ ...record, awardedAt: '2026-02-30' }]);
});

test('supplied local image/alt are retained and image failure removes media, not learning text', () => {
  const block = decorate('learning-spotlight', [{ ...course, image: { src: '/icons/search.svg', alt: 'Existing local asset used only for the media contract test' } }]);
  const image = block.querySelector('img');
  assert.equal(image.getAttribute('src'), '/icons/search.svg');
  assert.match(image.getAttribute('alt'), /media contract test/);
  assert.equal(image.getAttribute('loading'), 'lazy');
  mock.method(console, 'warn', () => undefined);
  image.dispatch('error');
  assert.equal(block.querySelectorAll('figure').length, 0);
  assert.equal(block.querySelector('article').classList.contains('learning-has-media'), false);
  assert.match(block.textContent, /Demo: React Component Composition/);
});

test('external image sources and missing alternatives do not produce replacement artwork', () => {
  invalid('recommended-learning', [{ ...course, image: { src: 'https://external.test/image.png', alt: 'Unapproved' } }]);
  invalid('recommended-learning', [{ ...course, image: { src: '/icons/search.svg' } }]);
});

test('unsafe heading/field markup fails closed without affecting a neighboring block', () => {
  const doc = createDocument();
  const good = rawBlock('learning-stats', validRecords('learning-stats'), doc);
  const bad = rawBlock('continue-learning', [course], doc);
  const script = doc.createElement('script');
  script.textContent = 'unsafe fixture';
  bad.children[1].children[1].append(script);
  mock.method(console, 'warn', () => undefined);
  continued(bad);
  stats(good);
  assert.equal(bad.dataset.learningState, 'invalid');
  assert.equal(bad.querySelectorAll('script').length, 0);
  assert.equal(good.dataset.learningState, 'ready');
  const unsafe = rawBlock('learning-spotlight', [course], doc);
  unsafe.querySelector('h2').setAttribute('onclick', 'unsafe fixture');
  spotlight(unsafe);
  assert.equal(unsafe.dataset.learningState, 'invalid');
});

test('row and field instrumentation move to corresponding semantic content without page bootstrap', () => {
  const block = rawBlock('continue-learning', [course]);
  const row = block.children[1];
  row.setAttribute('data-aue-resource', 'urn:fixture:course');
  row.children[0].querySelector('h3').setAttribute('data-aue-prop', 'content_title');
  continued(block);
  assert.equal(block.querySelector('article').getAttribute('data-aue-resource'), 'urn:fixture:course');
  assert.equal(block.querySelector('h3').getAttribute('data-aue-prop'), 'content_title');
});

test('recorded hours preserve null as unavailable, independently from explicit zero', () => {
  [null, 0].forEach((value) => {
    const block = decorate('learning-stats', [{ metric: 'recorded-learning-hours', label: 'Recorded learning hours', value }]);
    assert.equal(block.querySelector('dd').textContent, value === null ? 'Unavailable' : '0');
  });
});

test('repeated blocks use distinct accessible heading IDs without colliding with existing content', () => {
  const doc = createDocument();
  const first = rawBlock('learning-spotlight', [course], doc);
  doc.body.append(first);
  spotlight(first);
  const { id } = first.querySelector('h2');
  const collision = doc.createElement('p');
  collision.id = `learning-heading-${Number(id.split('-').at(-1)) + 1}`;
  doc.body.append(collision);
  const second = rawBlock('learning-spotlight', [course], doc);
  doc.body.append(second);
  spotlight(second);
  assert.notEqual(second.querySelector('h2').id, id);
  assert.notEqual(second.querySelector('h2').id, collision.id);
});

test('supplied related-learning lists render while duplicate fact labels are invalid', () => {
  const doc = createDocument();
  const list = doc.createElement('ul');
  const item = doc.createElement('li');
  item.textContent = course.title;
  list.append(item);
  const block = rawBlock('skills-development', [{ skill: 'React components', evidence: ['GOAL'], related: list }], doc);
  skills(block);
  assert.equal(block.dataset.learningState, 'ready');
  assert.match(block.textContent, /Demo: React Component Composition/);
  invalid('recommended-learning', [{ ...course, skills: ['React components', 'React components'] }]);
});

test('nonempty loose block text is malformed rather than a fabricated empty success', () => {
  const doc = createDocument();
  const block = doc.createElement('div');
  block.textContent = 'Malformed authoring fixture';
  mock.method(console, 'warn', () => undefined);
  spotlight(block);
  assert.equal(block.dataset.learningState, 'invalid');
});

test('named facts do not depend on paragraph order and reject unknown or duplicated keys', () => {
  const ordered = rawBlock('continue-learning', [course]);
  const facts = ordered.children[1].children[1];
  facts.replaceChildren(...[...facts.children].reverse());
  continued(ordered);
  assert.equal(ordered.dataset.learningState, 'ready');
  assert.equal(ordered.querySelector('progress').getAttribute('value'), '45');
  mock.method(console, 'warn', () => undefined);
  ['Unknown field:', 'State:'].forEach((key) => {
    const block = rawBlock('continue-learning', [course]);
    const paragraph = block.ownerDocument.createElement('p');
    const label = block.ownerDocument.createElement('strong');
    label.textContent = key;
    paragraph.append(label, block.ownerDocument.createTextNode(' STARTED'));
    block.children[1].children[1].append(paragraph);
    continued(block);
    assert.equal(block.dataset.learningState, 'invalid');
  });
});
