/* eslint-env node */
/* global globalThis */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { afterEach, mock, test } from 'node:test';
import {
  COURSE_OUTLINE, readCourseOutline,
} from '../scripts/course-outline-contract.js';
import {
  parseCourseOutlineEdsSection, parseMockEdsSection, PAGE_BLOCKS,
  validateMockLearnerPage,
} from '../scripts/mock-learner-page-api.js';
import decorate, { verifyCourseOutline } from '../blocks/cohort-course-outline/cohort-course-outline.js';
import initializePreview from '../scripts/course-outline-preview.js';
import { createDocument, snapshot } from './helpers/learning-dom.js';

const preview = readFileSync(new URL('../drafts/course-outline-preview.html', import.meta.url), 'utf8');
const examples = [...preview.matchAll(/<template data-outline-example="([^"]+)">([\s\S]*?)<\/template>/g)]
  .map(([, name, html]) => ({ name, html }));
afterEach(() => mock.restoreAll());

const decode = (text) => text.replace(/&(amp|lt|gt|quot|#39);/g, (match, key) => ({
  amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'",
}[key]));

// Extend the existing dependency-free DOM with inert-template construction, not browser layout.
function environment() {
  const doc = createDocument();
  doc.baseURI = 'http://localhost:3000/course-outline-preview?rum=off';
  const create = doc.createElement;
  function parse(html) {
    const root = create('div');
    const stack = [root];
    (html.match(/<[^>]+>|[^<]+/g) || []).forEach((token) => {
      if (token.startsWith('</')) {
        assert.equal(stack.pop().tagName.toLowerCase(), token.slice(2, -1));
      } else if (token.startsWith('<')) {
        const name = token.match(/^<([\w-]+)/)[1];
        const node = doc.createElement(name);
        const attributeText = token.slice(name.length + 1, -1);
        [...attributeText.matchAll(/([\w-]+)="([^"]*)"/g)].forEach(([, key, value]) => {
          node.setAttribute(key, decode(value));
        });
        stack[stack.length - 1].append(node);
        if (!['img', 'br', 'input'].includes(name)) stack.push(node);
      } else stack[stack.length - 1].append(doc.createTextNode(decode(token)));
    });
    assert.equal(stack.length, 1);
    Object.defineProperty(root, 'firstChild', { get: () => root.childNodes[0] });
    return root;
  }
  doc.createElement = (name) => {
    const node = create(name);
    node.contains = (target) => node === target || node.querySelectorAll('*').includes(target);
    node.focus = () => { doc.activeElement = node; };
    if (name === 'template') {
      let source = '';
      Object.defineProperty(node, 'innerHTML', {
        get: () => source,
        set: (html) => { source = html; node.content = parse(html); },
      });
    }
    return node;
  };
  return { doc, parse };
}

async function raw(index = 0, html = examples[index].html) {
  const { doc } = environment();
  const section = await parseCourseOutlineEdsSection(html, doc);
  doc.body.append(section);
  return section.children[0];
}

function fact(block, row, label) {
  return block.children[row].children[1].children.find((p) => p.children[0].textContent === `${label}:`);
}

function setFact(block, row, label, value) {
  const p = fact(block, row, label);
  p.replaceChildren(p.children[0], ...(value === null ? [] : [p.ownerDocument.createTextNode(` ${value}`)]));
}

function activate(button) {
  button.focus();
  button.dispatch('click');
}

test('all static preview specimens are accepted without touching live page inventory', async () => {
  assert.equal(examples.length, 4);
  const expected = ['ready', 'empty', 'unavailable', 'ready'];
  for (let index = 0; index < examples.length; index += 1) {
    // eslint-disable-next-line no-await-in-loop
    const block = await raw(index);
    assert.equal(readCourseOutline(block).status, expected[index]);
  }
  assert.equal(PAGE_BLOCKS.length, 12);
  assert.equal(PAGE_BLOCKS.includes(COURSE_OUTLINE), false);
  const liveSection = { block: COURSE_OUTLINE, html: examples[0].html };
  assert.throws(() => parseMockEdsSection(liveSection, environment().doc));
  assert.throws(() => validateMockLearnerPage({
    schemaVersion: 2,
    demoOnly: true,
    source: 'synthetic-demo',
    optionalPlan: { schemaVersion: 1, blocks: [COURSE_OUTLINE] },
    sections: [],
    omittedSections: [],
  }));
});

test('exact source titles, bindings, numeric/null evidence and ordering survive reconstruction', async () => {
  const block = await raw();
  const data = readCourseOutline(block);
  assert.equal(data.context.title, 'Demo Program: JavaScript and React Interface Engineering');
  assert.equal(data.curriculum.title, 'Demo web interface practice curriculum');
  assert.equal(data.binding.enrollmentId, 'DEMO_USER_001/learningProgram:demo-v2-web');
  assert.equal(data.context.progressPercent, 57.5);
  assert.deepEqual(data.curriculum.sections.map((record) => record.order), [1, 2, 3, 4]);
  const sectionProgress = data.curriculum.sections.map((record) => record.progressPercent);
  const itemProgress = data.curriculum.sections[1].lessons.map((record) => record.progressPercent);
  assert.deepEqual(sectionProgress, [100, 35, 0, null]);
  assert.deepEqual(itemProgress, [20, 70]);
  assert.equal(data.curriculum.sections[0].lessons[1].progressPercent, null);
  assert.equal(data.curriculum.sections[0].lessons[1].progressEvidence.unknownReason, 'source_null');
  assert.equal(data.context.action, null);
});

[
  ['missing cell', (block) => block.children[1].children[3].remove()],
  ['extra cell', (block) => block.children[1].append(block.ownerDocument.createElement('div'))],
  ['wrong cell tag', (block) => { block.children[1].children[3].tagName = 'P'; }],
  ['H1 header', (block) => { block.querySelector('h2').tagName = 'H1'; }],
  ['wrong section heading', (block) => { block.querySelector('h3').tagName = 'H4'; }],
  ['wrong item heading', (block) => { block.querySelector('h4').tagName = 'H3'; }],
  ['unknown fact', (block) => { fact(block, 0, 'Curriculum title').children[0].textContent = 'Cohort title:'; }],
  ['missing null', (block) => fact(block, 3, 'Progress (%)').remove()],
  ['duplicate fact', (block) => {
    const p = block.ownerDocument.createElement('p');
    const label = block.ownerDocument.createElement('strong');
    label.textContent = 'State:';
    p.append(label, block.ownerDocument.createTextNode(' COMPLETED'));
    block.children[1].children[1].append(p);
  }],
  ['wrong parent', (block) => setFact(block, 2, 'Parent section ID', 'section:synthetic:other')],
  ['duplicate identity', (block) => setFact(block, 4, 'Section ID', readCourseOutline(block).curriculum.sections[0].id)],
  ['duplicate order', (block) => setFact(block, 4, 'Order', 1)],
  ['unknown status', (block) => setFact(block, 1, 'State', 'STARTED')],
  ['contradictory progress', (block) => setFact(block, 1, 'Progress (%)', 40)],
  ['null made zero', (block) => setFact(block, 3, 'Progress (%)', 0)],
  ['invalid numeric', (block) => setFact(block, 1, 'Progress (%)', 'Infinity')],
  ['wrong learner', (block) => setFact(block, 0, 'Learner ID', 'DEMO_USER_002')],
  ['cohort alias', (block) => setFact(block, 0, 'Context kind', 'cohort')],
  ['source version', (block) => setFact(block, 0, 'Source version', 2)],
  ['unknown children', (block) => setFact(block, 1, 'Lessons available', 'false')],
  ['extra attributes', (block) => block.querySelector('h4').setAttribute('onclick', 'never-run')],
  ['style', (block) => block.children[1].setAttribute('style', 'width:9000px')],
  ['image', (block) => block.children[1].children[2].append(block.ownerDocument.createElement('img'))],
  ['unapproved action', (block) => {
    const a = block.ownerDocument.createElement('a');
    a.setAttribute('href', '/route');
    a.textContent = 'See courses';
    block.children[0].children[3].append(a);
  }],
].forEach(([name, change]) => {
  test(`Outline rejects ${name} instead of repairing source`, async () => {
    const block = await raw();
    change(block);
    assert.throws(() => readCourseOutline(block));
  });
});

test('malformed source HTML is rejected while inert, before active reconstruction', async () => {
  const { doc } = environment();
  await assert.rejects(parseCourseOutlineEdsSection(examples[0].html.replace('<h3>', '<script>never-run</script><h3>'), doc));
  await assert.rejects(parseCourseOutlineEdsSection(null, doc));
  assert.equal(doc.body.children.length, 0);
});

test('encoded markup remains plain content and never becomes executable nodes', async () => {
  const html = examples[0].html.replace('Demo orientation</h3>', 'Controlled &amp; &lt; &gt; &quot; &#39; text</h3>');
  const block = await raw(0, html);
  decorate(block);
  assert.equal(block.querySelector('h3').textContent, 'Controlled & < > " \' text');
  assert.equal(block.querySelectorAll('script,em,img,a').length, 0);
});

test('decoration renders real H2/H3/H4 content and collapses known children independently', async () => {
  const block = await raw();
  const data = readCourseOutline(block);
  decorate(block);
  assert.equal(verifyCourseOutline(block), true);
  assert.equal(block.querySelector('h2').textContent, data.heading);
  assert.equal(block.querySelector('.course-outline-curriculum-title').textContent, data.curriculum.title);
  assert.deepEqual(
    block.querySelectorAll('h4').map((node) => node.textContent),
    data.curriculum.sections.flatMap((record) => (
      (record.lessons || []).map((child) => child.title)
    )),
  );
  const buttons = block.querySelectorAll('.course-outline-toggle');
  assert.equal(buttons.length, 3);
  buttons.forEach((button) => {
    assert.equal(button.type, 'button');
    assert.equal(button.parentElement.tagName, 'H3');
    assert.equal(button.getAttribute('aria-expanded'), 'false');
    const panel = block.ownerDocument.getElementById(button.getAttribute('aria-controls'));
    assert.equal(panel.hidden, true);
    assert.equal(panel.querySelectorAll('a,button,input').length, 0);
  });
  activate(buttons[0]);
  activate(buttons[1]);
  assert.equal(buttons[0].getAttribute('aria-expanded'), 'true');
  assert.equal(buttons[1].getAttribute('aria-expanded'), 'true');
  activate(buttons[0]);
  assert.equal(buttons[0].getAttribute('aria-expanded'), 'false');
  assert.equal(buttons[1].getAttribute('aria-expanded'), 'true');
  assert.equal(block.ownerDocument.activeElement, buttons[0]);
});

test('Show more/less reveals only supplied sections, preserving order and expanded state', async () => {
  const block = await raw();
  decorate(block);
  const sections = block.querySelectorAll('.course-outline-section');
  const more = block.querySelector('.course-outline-more');
  assert.deepEqual(sections.map((node) => node.hidden), [false, false, false, true]);
  const toggle = block.querySelector('.course-outline-toggle');
  activate(toggle);
  activate(more);
  assert.equal(more.getAttribute('aria-expanded'), 'true');
  assert.deepEqual(sections.map((node) => node.hidden), [false, false, false, false]);
  assert.equal(sections[3].querySelector('button'), null);
  sections[3].querySelector('h3').focus();
  more.dispatch('click');
  assert.equal(sections[3].hidden, true);
  assert.equal(block.ownerDocument.activeElement, more);
  assert.equal(toggle.getAttribute('aria-expanded'), 'true');
});

test('collapse restores focus if a controlled descendant would otherwise be hidden', async () => {
  const block = await raw();
  decorate(block);
  const button = block.querySelector('.course-outline-toggle');
  activate(button);
  const panel = block.ownerDocument.getElementById(button.getAttribute('aria-controls'));
  panel.querySelector('h4').focus();
  button.dispatch('click');
  assert.equal(panel.hidden, true);
  assert.equal(block.ownerDocument.activeElement, button);
  assert.equal(button.listeners.has('keydown'), false);
});

test('header-only previews stay visible and unavailable details do not acquire a fake toggle', async () => {
  for (let index = 1; index <= 2; index += 1) {
    // eslint-disable-next-line no-await-in-loop
    const block = await raw(index);
    decorate(block);
    assert.equal(verifyCourseOutline(block), true);
    assert.equal(block.querySelectorAll('h3,h4,button,progress').length, 0);
    assert.equal(block.hidden, false);
  }
  const hr = await raw(3);
  decorate(hr);
  activate(hr.querySelector('.course-outline-more'));
  const unavailable = hr.querySelectorAll('.course-outline-section')[3];
  assert.equal(unavailable.querySelector('button'), null);
  assert.ok(unavailable.textContent.includes('Progress unavailable'));
  assert.ok(unavailable.textContent.includes('Section details unavailable'));
});

test('repeat decoration does not duplicate IDs, nodes, values or event listeners', async () => {
  const block = await raw();
  decorate(block);
  const before = snapshot(block);
  decorate(block);
  assert.deepEqual(snapshot(block), before);
  const other = await raw(3);
  block.ownerDocument.body.append(other);
  decorate(other);
  const ids = [...block.querySelectorAll('[id]'), ...other.querySelectorAll('[id]')].map((node) => node.id);
  assert.equal(new Set(ids).size, ids.length);
  const more = block.querySelector('.course-outline-more');
  activate(more);
  assert.equal(more.getAttribute('aria-expanded'), 'true');
});

test('invalid decoration logs a scoped diagnostic, clears raw content and leaves neighbors intact', async () => {
  const block = await raw();
  const neighbor = block.ownerDocument.createElement('p');
  neighbor.textContent = 'Unrelated existing block content';
  block.ownerDocument.body.append(neighbor);
  setFact(block, 1, 'Progress (%)', 40);
  const warning = mock.method(console, 'warn', () => undefined);
  decorate(block);
  assert.equal(block.dataset.learningState, 'invalid');
  assert.equal(block.children.length, 1);
  assert.equal(block.querySelector('[role="alert"]').textContent, 'This supplied course outline is unavailable.');
  assert.equal(neighbor.textContent, 'Unrelated existing block content');
  assert.equal(warning.mock.callCount(), 1);
});

test('invalid root attributes cannot retain hidden content, styles or event handlers', async () => {
  const block = await raw();
  block.hidden = true;
  block.setAttribute('style', 'display:none');
  block.setAttribute('onclick', 'never-run');
  const warning = mock.method(console, 'warn', () => undefined);
  decorate(block);
  assert.equal(block.dataset.learningState, 'invalid');
  assert.equal(block.hidden, false);
  assert.equal(block.hasAttribute('style'), false);
  assert.equal(block.hasAttribute('onclick'), false);
  assert.equal(block.querySelectorAll('[role="alert"]').length, 1);
  assert.equal(warning.mock.callCount(), 1);
});

test('preview registers and decorates every backend specimen before announcing readiness', async () => {
  const { doc } = environment();
  const main = doc.createElement('main');
  const intro = doc.createElement('div');
  const status = doc.createElement('p');
  status.setAttribute('data-outline-preview-status', '');
  intro.append(status);
  main.append(intro);
  examples.forEach((example) => {
    const template = doc.createElement('template');
    template.dataset.outlineExample = example.name;
    template.innerHTML = example.html;
    main.append(template);
  });
  doc.body.append(main);
  const css = [];
  const eds = {
    loadCSS: async (url) => { css.push(url); },
    decorateSections(container) {
      container.children.filter((node) => node.tagName === 'DIV').forEach((section) => {
        const children = [...section.children];
        section.replaceChildren();
        children.forEach((node) => {
          const wrapper = doc.createElement('div');
          wrapper.append(node);
          section.append(wrapper);
        });
        section.classList.add('section');
      });
    },
    decorateBlocks(container) {
      container.querySelectorAll(':scope > div.section > div > div').forEach((block) => {
        if (!block.classList.contains(COURSE_OUTLINE)) return;
        block.classList.add('block');
        block.dataset.blockName = COURSE_OUTLINE;
        block.dataset.blockStatus = 'initialized';
      });
    },
    loadSections: async () => undefined,
  };
  const fetch = mock.method(globalThis, 'fetch', () => { throw new Error('No API requests'); });
  const assets = await initializePreview(main, {
    eds, importBlock: async () => ({ default: decorate }),
  });
  const blocks = main.querySelectorAll(`.${COURSE_OUTLINE}`);
  assert.equal(blocks.length, 4);
  assert.ok(blocks.every((block) => verifyCourseOutline(block)));
  assert.ok(main.querySelectorAll('[data-outline-example]').every((node) => !node.hidden));
  assert.equal(main.dataset.outlinePreviewState, 'ready');
  assert.equal(css.length, 2);
  assert.equal(await initializePreview(main), assets);
  assert.equal(css.length, 2);
  assert.equal(fetch.mock.callCount(), 0);
});
