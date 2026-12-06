/* eslint-env node */
import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';
import decorate, { dispose } from '../blocks/personalized-hero-carousel/personalized-hero-carousel.js';
import {
  PERSONALIZED_HERO, HERO_META_LABELS, HERO_FACT_LABELS,
  readPersonalizedHero, verifyPersonalizedHero,
} from '../scripts/personalized-hero-contract.js';
import { validateRawPersonalizedHero } from '../scripts/mock-learner-page-api.js';
import { createDocument, fixtureCell, snapshot } from './helpers/learning-dom.js';

const developer = [
  {
    id: 'course:17048545',
    kind: 'course',
    loId: 'course:17048545',
    title: 'VILT A1 - Build Content Fragments',
    state: 'STARTED',
    progressPercent: 40,
  },
  {
    id: 'course:demo-v2-web-react-components',
    kind: 'course',
    loId: 'course:demo-v2-web-react-components',
    title: 'Demo: React Component Composition',
    state: 'STARTED',
    progressPercent: 45,
    category: 'Technology',
    durationMinutes: 90,
  },
  {
    id: 'learningProgram:demo-v2-web',
    kind: 'learningProgram',
    loId: 'learningProgram:demo-v2-web',
    title: 'Demo Program: JavaScript and React Interface Engineering',
    state: 'STARTED',
    progressPercent: 57.5,
  },
];
const additional = [
  {
    id: 'course:demo-v2-marketo-journeys-marketo-campaigns',
    kind: 'course',
    loId: 'course:demo-v2-marketo-journeys-marketo-campaigns',
    title: 'Demo: Campaign Logic and Quality Review',
    state: 'STARTED',
    progressPercent: 65,
  },
  {
    id: 'course:demo-v2-business-analytics-excel-formulas',
    kind: 'course',
    loId: 'course:demo-v2-business-analytics-excel-formulas',
    title: 'Demo: Excel Formulas and Error Checking',
    state: 'STARTED',
    progressPercent: 30,
  },
  {
    id: 'course:demo-v2-sql-engineering-sql-select',
    kind: 'course',
    loId: 'course:demo-v2-sql-engineering-sql-select',
    title: 'Demo: SQL Filtering and Null Semantics',
    state: 'STARTED',
    progressPercent: 55,
  },
];

afterEach(() => mock.restoreAll());

function environment(width = 760) {
  const doc = createDocument();
  const create = doc.createElement;
  const observers = [];
  let currentWidth = width;
  doc.createElement = (tag) => {
    const node = create(tag);
    node.focus = () => { doc.activeElement = node; };
    node.contains = (target) => node === target || node.querySelectorAll('*').includes(target);
    node.style.setProperty = (name, value) => { node.style[name] = String(value); };
    node.getBoundingClientRect = () => ({ width: currentWidth });
    return node;
  };
  doc.defaultView = {
    ResizeObserver: class {
      constructor(callback) { this.callback = callback; observers.push(this); }

      observe(node) { this.target = node; }

      disconnect() { this.disconnected = true; }
    },
  };
  return {
    doc,
    observers,
    resize(nextWidth) {
      currentWidth = nextWidth;
      observers.filter((observer) => !observer.disconnected)
        .forEach((observer) => observer.callback());
    },
  };
}

function facts(doc, values, fieldLabels) {
  const cell = doc.createElement('div');
  Object.entries(fieldLabels).forEach(([field, label]) => {
    if (!Object.hasOwn(values, field)) return;
    const p = doc.createElement('p');
    const strong = doc.createElement('strong');
    strong.textContent = `${label}:`;
    p.append(strong);
    if (values[field] !== null) p.append(doc.createTextNode(` ${values[field]}`));
    cell.append(p);
  });
  return cell;
}

function rawHero(items = developer, {
  doc = environment().doc, status = items.length ? 'ready' : 'empty',
  heading = 'Welcome, Developer', description = items.length ? null : 'No current learning cards are available.',
} = {}) {
  const block = doc.createElement('div');
  block.className = PERSONALIZED_HERO;
  const intro = doc.createElement('div');
  const text = doc.createElement('div');
  const h1 = doc.createElement('h1');
  h1.textContent = heading;
  text.append(h1);
  if (description !== null) {
    const p = doc.createElement('p');
    p.textContent = description;
    text.append(p);
  }
  intro.append(text, facts(doc, { schemaVersion: 1, status }, HERO_META_LABELS));
  block.append(intro);
  items.forEach((item) => {
    const row = doc.createElement('div');
    const content = doc.createElement('div');
    const h3 = doc.createElement('h3');
    h3.textContent = item.title;
    content.append(h3);
    if (Object.hasOwn(item, 'description')) {
      const p = doc.createElement('p');
      p.textContent = item.description;
      content.append(p);
    }
    const actions = doc.createElement('div');
    ['action', 'secondaryAction'].forEach((field) => {
      if (item[field]) actions.append(...fixtureCell(doc, item[field]).childNodes);
    });
    row.append(content, facts(doc, item, HERO_FACT_LABELS), fixtureCell(doc, item.image), actions);
    block.append(row);
  });
  doc.body.append(block);
  return block;
}

function buttons(block) {
  return {
    previous: block.querySelector('[aria-label="Previous learning cards"]'),
    next: block.querySelector('[aria-label="Next learning cards"]'),
    pagination: block.querySelector('.personalized-hero-pagination'),
  };
}

function visible(block) {
  return block.querySelector('.personalized-hero-slides').children.filter((node) => !node.hidden)
    .map((node) => node.querySelector('[data-hero-item-id]').dataset.heroItemId);
}

function click(node) {
  node.focus();
  node.dispatch('click');
}

test('Hero raw schema and four-cell rows validate without weakening the legacy H2 contracts', () => {
  const block = rawHero();
  assert.doesNotThrow(() => validateRawPersonalizedHero(block));
  const ids = readPersonalizedHero(block).items.map((item) => item.id);
  assert.deepEqual(ids, developer.map((item) => item.id));
  block.querySelector('h1').tagName = 'H2';
  assert.throws(() => validateRawPersonalizedHero(block));
});

test('two-card manual groups preserve source order, exact progress, boundaries and activating focus', () => {
  const block = rawHero();
  decorate(block);
  assert.equal(verifyPersonalizedHero(block), true);
  assert.equal(block.querySelectorAll('h1').length, 1);
  assert.deepEqual(visible(block), developer.slice(0, 2).map((item) => item.id));
  assert.deepEqual(block.querySelectorAll('progress').map((node) => node.getAttribute('value')), ['40', '45', '57.5']);
  const { previous, next } = buttons(block);
  click(previous);
  assert.equal(block.dataset.heroPage, '1');
  assert.equal(previous.getAttribute('aria-disabled'), 'true');
  click(next);
  assert.deepEqual(visible(block), [developer[2].id]);
  assert.equal(block.ownerDocument.activeElement, next);
  assert.equal(next.getAttribute('aria-disabled'), 'true');
  click(next);
  assert.equal(block.dataset.heroPage, '2');
  assert.equal(block.ownerDocument.activeElement, next);
  assert.match(block.querySelector('.personalized-hero-announcement').textContent, /Page 2 of 2/);
  click(previous);
  assert.equal(block.dataset.heroPage, '1');
});

test('pagination retains its actual button nodes/focus and controls-only arrow keys do not hijack content', () => {
  const { doc } = environment(316);
  const block = rawHero(developer, { doc });
  decorate(block);
  const { pagination, next } = buttons(block);
  const target = pagination.children[2];
  target.focus();
  pagination.listeners.get('click').handler({ target });
  assert.equal(block.dataset.heroPage, '3');
  assert.equal(pagination.children[2], target);
  assert.equal(doc.activeElement, target);
  assert.equal(target.getAttribute('aria-current'), 'true');
  const { handler } = block.querySelector('.personalized-hero-controls').listeners.get('keydown');
  let prevented = false;
  handler({ target: next, key: 'ArrowLeft', preventDefault() { prevented = true; } });
  assert.equal(block.dataset.heroPage, '2');
  assert.equal(prevented, true);
  prevented = false;
  handler({ target: block.querySelector('h3'), key: 'ArrowRight', preventDefault() { prevented = true; } });
  assert.equal(block.dataset.heroPage, '2');
  assert.equal(prevented, false);
});

test('actual inner-width threshold controls one/two groups and keeps a focused supplied action visible on resize', () => {
  const env = environment(599);
  const records = developer.map((item) => ({ ...item, action: { href: '#controlled-preview', label: 'View controlled preview' } }));
  const block = rawHero(records, { doc: env.doc });
  decorate(block);
  assert.equal(block.dataset.heroVisibleCards, '1');
  click(buttons(block).next);
  const focused = block.querySelectorAll('article')[1].querySelector('a');
  focused.focus();
  env.resize(600);
  assert.equal(block.dataset.heroVisibleCards, '2');
  assert.equal(env.doc.activeElement, focused);
  assert.deepEqual(visible(block), developer.slice(0, 2).map((item) => item.id));
  env.resize(316);
  assert.equal(block.dataset.heroVisibleCards, '1');
  assert.deepEqual(visible(block), [developer[1].id]);
});

test('more than four controlled pages use text/arrows and reach every original card without clones or a cap', () => {
  const env = environment(254);
  const records = [...developer, ...additional];
  const block = rawHero(records, {
    doc: env.doc, description: 'Controlled contract fixture across existing sources, not a learner composition.',
  });
  decorate(block);
  const { next, pagination } = buttons(block);
  assert.equal(pagination.children.length, 0);
  const reached = [];
  for (let i = 0; i < records.length; i += 1) {
    reached.push(...visible(block));
    click(next);
  }
  assert.deepEqual(reached, records.map((item) => item.id));
  assert.equal(block.querySelectorAll('[data-hero-item-id]').length, records.length);
  assert.equal(block.dataset.heroPage, String(records.length));
});

test('one-card and valid zero-card regions never create fake cards or available carousel controls', () => {
  const one = rawHero(developer.slice(0, 1));
  decorate(one);
  assert.equal(one.querySelector('.personalized-hero-controls').hidden, true);
  assert.equal(one.querySelectorAll('[data-hero-item-id]').length, 1);
  ['empty', 'unavailable'].forEach((status) => {
    const block = rawHero([], { status, description: 'Explicit controlled source state.' });
    decorate(block);
    assert.equal(verifyPersonalizedHero(block), true);
    assert.equal(block.hidden, false);
    assert.equal(block.querySelectorAll('h1').length, 1);
    assert.equal(block.querySelectorAll('[data-hero-item-id], button, img, a, progress').length, 0);
    assert.match(block.textContent, /Explicit controlled source state/);
  });
});

test('explicit awards show their source/date/nonofficial notice without fabricated progress or credentials', () => {
  const block = rawHero([{
    id: 'achievement:DEMO_USER_007:agile-sequence',
    kind: 'achievement',
    loId: 'learningProgram:demo-v2-agile-scrum',
    title: 'Demo award: Agile team foundations',
    type: 'PROGRAM_COMPLETION',
    relatedLearning: 'Demo Program: Agile and Scrum Team Foundations',
    state: 'COMPLETED',
    awardedAt: '2026-09-15T16:00:00.000Z',
    provenance: 'synthetic-demo',
  }]);
  decorate(block);
  assert.equal(verifyPersonalizedHero(block), true);
  assert.equal(block.querySelectorAll('progress, a, img').length, 0);
  assert.equal(block.querySelector('time').getAttribute('datetime'), '2026-09-15T16:00:00.000Z');
  assert.match(block.textContent, /not an official qualification/);
});

[null, 'Infinity', -1, 0, 100].forEach((progressPercent) => {
  test(`active Hero rejects unavailable/invalid progress ${progressPercent} rather than filling zero`, () => {
    const block = rawHero([{ ...developer[0], progressPercent }]);
    assert.throws(() => validateRawPersonalizedHero(block));
    const warning = mock.method(console, 'warn', () => undefined);
    decorate(block);
    assert.equal(block.dataset.learningState, 'invalid');
    assert.equal(block.querySelectorAll('[role="alert"]').length, 1);
    assert.ok(warning.mock.calls.length);
  });
});

test('Hero rejects duplicate source IDs, extra cells, unsafe attributes and contradictory zero-card status', () => {
  assert.throws(() => validateRawPersonalizedHero(rawHero([developer[0], developer[0]])));
  assert.throws(() => validateRawPersonalizedHero(rawHero([], { status: 'ready' })));
  assert.throws(() => validateRawPersonalizedHero(rawHero(developer, { status: 'empty' })));
  const extra = rawHero();
  extra.children[1].append(fixtureCell(extra.ownerDocument, 'Unexpected fifth field'));
  assert.throws(() => validateRawPersonalizedHero(extra));
  const unsafe = rawHero();
  unsafe.querySelector('h1').setAttribute('onclick', 'Never executed controlled input');
  assert.throws(() => validateRawPersonalizedHero(unsafe));
});

[
  '#', '//external.test/course', 'https://external.test/course',
  ' /learning-blocks#preview-target', 'learning-blocks#preview-target',
  'http://localhost:3000/learning-blocks#preview-target',
  // eslint-disable-next-line no-script-url -- Deliberately invalid contract test input.
  'javascript:controlled',
].forEach((href) => {
  test(`Hero rejects unsafe/unsupplied navigation ${href}`, () => {
    assert.throws(() => validateRawPersonalizedHero(rawHero([{
      ...developer[0], action: { href, label: 'Controlled action' },
    }])));
  });
});

test('optional media/actions are supplied only, failed media warns/removes itself and plain content is not a tab stop', () => {
  const warning = mock.method(console, 'warn', () => undefined);
  const block = rawHero([{
    ...developer[0],
    image: { src: '/icons/search.svg', alt: 'Existing local asset for a controlled media test only' },
    action: { href: '/learning-blocks#preview-target', label: 'Open controlled preview' },
    secondaryAction: { href: '#details', label: 'Read controlled detail' },
  }]);
  assert.doesNotThrow(() => validateRawPersonalizedHero(block));
  decorate(block);
  assert.equal(block.querySelectorAll('a').length, 2);
  assert.equal(block.querySelector('article').getAttribute('tabindex'), null);
  block.querySelector('img').dispatch('error');
  assert.equal(block.querySelectorAll('img, figure').length, 0);
  assert.equal(block.dataset.learningState, 'ready');
  assert.ok(warning.mock.calls.length);
  const plain = rawHero(developer.slice(0, 1));
  decorate(plain);
  assert.equal(plain.querySelectorAll('img, a').length, 0);
});

test('Hero actions from an inert template validate and clone against the supplied active document', () => {
  const active = environment().doc;
  const inert = environment().doc;
  inert.baseURI = 'about:blank';
  const block = rawHero([{
    ...developer[0],
    image: { src: '/icons/search.svg', alt: 'Controlled inert-template media' },
    action: { href: '/learning-blocks#preview-target', label: 'Controlled preview action' },
  }], { doc: inert });
  assert.doesNotThrow(() => readPersonalizedHero(block, active));
  assert.doesNotThrow(() => validateRawPersonalizedHero(block, active));
});

test('same-node decoration is idempotent and explicit discard tears down the sole resize observer', () => {
  const env = environment();
  const block = rawHero(developer, { doc: env.doc });
  decorate(block);
  const first = snapshot(block);
  decorate(block);
  assert.deepEqual(snapshot(block), first);
  assert.equal(env.observers.length, 1);
  dispose(block);
  dispose(block);
  assert.equal(env.observers[0].disconnected, true);
  env.resize(316);
  assert.equal(block.dataset.heroVisibleCards, '2');
});
