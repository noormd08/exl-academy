/* eslint-env node */
/* global globalThis */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { afterEach, mock, test } from 'node:test';
import prepareAuthoredLearningBlocks, {
  LEARNING_BLOCKS, prepareLearningBlockAssets,
} from '../scripts/learning-blocks.js';
import { prepareEdsBlockAssets } from '../scripts/mock-learner-eds.js';
import { validateMockLearnerPage, validateRawLearningBlock } from '../scripts/mock-learner-page-api.js';
import { createDocument, rawBlock, snapshot } from './helpers/learning-dom.js';
import { validRecords } from './fixtures/learning-records.js';
import { PERSONALIZED_HERO } from '../scripts/personalized-hero-contract.js';

afterEach(() => mock.restoreAll());

function staging(doc = createDocument()) {
  const main = doc.createElement('main');
  LEARNING_BLOCKS.forEach((name) => {
    const section = doc.createElement('div');
    section.append(rawBlock(name, validRecords(name), doc));
    main.append(section);
  });
  return main;
}

function register(main) {
  main.children.forEach((section) => {
    if (section.dataset.sectionStatus) return;
    section.classList.add('section');
    section.dataset.sectionStatus = 'initialized';
    const [block] = section.children;
    block.dataset.blockName = block.className;
    block.dataset.blockStatus = 'initialized';
    block.classList.add('block');
    const wrapper = main.ownerDocument.createElement('div');
    wrapper.append(block);
    section.append(wrapper);
  });
}

function harness() {
  const events = [];
  const calls = new Map();
  return {
    events,
    calls,
    dependencies: {
      decorateMain: register,
      eds: {
        async loadCSS(href) { events.push({ type: 'css', href }); },
        async loadSection(section) {
          assert.ok(section.querySelectorAll('div.block').every((block) => block.dataset.blockStatus === 'loaded'));
          section.dataset.sectionStatus = 'loaded';
        },
      },
      async importBlock(name) {
        events.push({ type: 'js', name });
        const module = await import(`../blocks/${name}/${name}.js`);
        return {
          default(block) {
            calls.set(block, (calls.get(block) || 0) + 1);
            return module.default(block);
          },
        };
      },
    },
  };
}

test('all eight local decorators and nine CSS files finish before shell startup', async () => {
  const state = harness();
  await prepareLearningBlockAssets(state.dependencies);
  state.events.push({ type: 'shell' });
  assert.equal(state.events[0].type, 'css');
  assert.ok(state.events[0].href.endsWith('/styles/learning-blocks.css'));
  const css = state.events.filter((event) => event.type === 'css').map((event) => event.href);
  assert.equal(css.length, 9);
  assert.equal(new Set(css).size, 9);
  assert.deepEqual(state.events.filter((event) => event.type === 'js').map((event) => event.name).sort(), [...LEARNING_BLOCKS].sort());
  assert.equal(state.events.at(-1).type, 'shell');
});

test('retained decorators handle all eight after codeBasePath mutation, with exact-once section loading', async () => {
  const state = harness();
  const assets = await prepareLearningBlockAssets(state.dependencies);
  const oldWindow = globalThis.window;
  globalThis.window = { hlx: { codeBasePath: 'https://shell.invalid' } };
  try {
    const main = staging();
    await assets.decorate(main);
    const first = snapshot(main);
    await assets.decorate(main);
    assert.deepEqual(snapshot(main), first);
    assert.equal(state.calls.size, 8);
    assert.ok([...state.calls.values()].every((count) => count === 1));
    assert.ok(main.querySelectorAll('div.block').every((block) => block.dataset.learningState === 'ready'));
    assert.ok(main.children.every((section) => section.dataset.sectionStatus === 'loaded'));
    assert.equal(state.events.filter((event) => event.type === 'js').length, 8);
    assert.equal(state.events.filter((event) => event.type === 'css').length, 9);
  } finally {
    globalThis.window = oldWindow;
  }
});

test('authored startup leaves unrelated existing blocks to the normal EDS lifecycle', async () => {
  const state = harness();
  const main = staging();
  register(main);
  const legacy = main.ownerDocument.createElement('div');
  legacy.className = 'cards block';
  legacy.dataset.blockName = 'cards';
  legacy.dataset.blockStatus = 'initialized';
  main.children[0].children[0].append(legacy);
  await prepareAuthoredLearningBlocks(main, state.dependencies);
  assert.equal(legacy.dataset.blockStatus, 'initialized');
  assert.equal(state.calls.size, 8);
  assert.equal(main.children[0].dataset.sectionStatus, 'initialized');
});

test('a normal page with no new authored block requests no new block CSS or decorators', async () => {
  const state = harness();
  const main = createDocument().createElement('main');
  const legacy = main.ownerDocument.createElement('div');
  legacy.className = 'pl-todays-plan';
  main.append(legacy);
  assert.equal(await prepareAuthoredLearningBlocks(main, state.dependencies), null);
  assert.deepEqual(state.events, []);
});

test('a generic loaded marker cannot disguise malformed new block output', async () => {
  const state = harness();
  const main = staging();
  main.children[0].querySelector('h3').textContent = '';
  const assets = await prepareLearningBlockAssets(state.dependencies);
  mock.method(console, 'warn', () => undefined);
  await assert.rejects(assets.decorate(main), /decoration did not complete/);
  const [block] = main.querySelectorAll('div.block');
  assert.equal(block.dataset.learningState, 'invalid');
  assert.notEqual(block.dataset.blockStatus, 'loaded');
});

test('malformed authored content stays an explicit per-block error without blocking valid neighbors', async () => {
  const state = harness();
  const main = staging();
  register(main);
  main.children[0].querySelector('h3').textContent = '';
  mock.method(console, 'warn', () => undefined);
  const assets = await prepareAuthoredLearningBlocks(main, state.dependencies);
  const blocks = main.querySelectorAll('div.block');
  assert.equal(blocks.filter((block) => block.dataset.learningState === 'invalid').length, 1);
  assert.equal(blocks.filter((block) => block.dataset.learningState === 'ready').length, 7);
  assert.ok(blocks.every((block) => block.dataset.blockStatus === 'loaded'));
  await assert.rejects(assets.decorate(main), /decoration did not complete/);
});

test('a failed shared stylesheet rejects preparation before any new decorator can run', async () => {
  const state = harness();
  state.dependencies.eds.loadCSS = async () => { throw new Error('Controlled CSS failure'); };
  await assert.rejects(prepareLearningBlockAssets(state.dependencies), /Controlled CSS failure/);
  assert.equal(state.events.filter((event) => event.type === 'js').length, 0);
});

test('uncontrolled or duplicated asset names are rejected before I/O', async () => {
  const state = harness();
  await assert.rejects(prepareEdsBlockAssets(['../other'], 'styles/learning-blocks.css', state.dependencies), /Invalid local EDS/);
  await assert.rejects(prepareEdsBlockAssets(['cards', 'cards'], 'styles/learning-blocks.css', state.dependencies), /Invalid local EDS/);
  assert.deepEqual(state.events, []);
});

LEARNING_BLOCKS.forEach((name) => {
  test(`the API validates ${name} metadata but still rejects malformed raw content`, () => {
    assert.doesNotThrow(() => validateMockLearnerPage({
      schemaVersion: 2,
      demoOnly: true,
      source: 'synthetic-demo',
      optionalPlan: { schemaVersion: 1, blocks: [name] },
      sections: [
        { planIndex: 0, block: PERSONALIZED_HERO, html: 'Controlled mandatory section, not parsed in this envelope test' },
        { planIndex: 1, block: name, html: `<div><div class="${name}"></div></div>` },
      ],
      omittedSections: [],
    }));
    const malformed = createDocument().createElement('div');
    malformed.className = name;
    assert.throws(() => validateRawLearningBlock(malformed, name));
  });
});

test('actual authoring aggregates register all definitions, models and filters without dangling references', () => {
  const read = (file) => JSON.parse(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'));
  const definitions = read('component-definition.json').groups.flatMap((group) => group.components);
  const models = read('component-models.json');
  const filters = read('component-filters.json');
  [definitions, models, filters].forEach((items) => {
    assert.equal(new Set(items.map((item) => item.id)).size, items.length);
  });
  LEARNING_BLOCKS.forEach((name) => {
    const source = read(`blocks/${name}/_${name}.json`);
    source.definitions.forEach((item) => {
      assert.deepEqual(definitions.find((row) => row.id === item.id), item);
    });
    source.models.forEach((item) => {
      assert.deepEqual(models.find((row) => row.id === item.id), item);
    });
    source.filters.forEach((item) => {
      assert.deepEqual(filters.find((row) => row.id === item.id), item);
    });
    assert.ok(filters.find((item) => item.id === 'section').components.includes(name));
  });
  const intro = models.find((item) => item.id === 'learning-intro');
  assert.ok(intro.fields.every((field) => field.name.startsWith('intro_')));
  assert.deepEqual(intro.fields.find((field) => field.name === 'intro_headingType').options.map((option) => option.value), ['h2']);
});
