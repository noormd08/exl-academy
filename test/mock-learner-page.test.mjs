/* eslint-env node */
/* global globalThis */
import assert from 'node:assert/strict';
import {
  afterEach, beforeEach, mock, test,
} from 'node:test';
import initMockLearnerPage from '../scripts/mock-learner-page.js';
import prepareLocalEdsAssets from '../scripts/mock-learner-eds.js';
import { PERSONALIZED_HERO } from '../scripts/personalized-hero-contract.js';
import {
  DEMO_LEARNERS, MockLearnerPageError, isMockLearnerPageEnabled,
  requestMockLearnerPage, validateMockLearnerPage,
} from '../scripts/mock-learner-page-api.js';

class Element {
  constructor(tag, ownerDocument) {
    this.tagName = tag.toUpperCase();
    this.nodeType = 1;
    this.ownerDocument = ownerDocument;
    this.children = [];
    this.attributes = [];
    this.dataset = {};
    this.style = {};
    this.listeners = {};
    this.className = '';
    this.textContent = '';
    this.classList = {
      add: (value) => { this.className = `${this.className} ${value}`.trim(); },
      contains: (value) => this.className.split(/\s+/).includes(value),
    };
  }

  append(...children) {
    children.forEach((child) => { child.parentElement = this; });
    this.children.push(...children);
  }

  prepend(child) {
    child.parentElement = this;
    this.children.unshift(child);
  }

  contains(child) { return this.children.includes(child); }

  remove() {
    if (this.parentElement) {
      this.parentElement.children = this.parentElement.children.filter((child) => child !== this);
      this.parentElement = null;
    }
  }

  replaceChildren(...children) {
    this.children.forEach((child) => { child.parentElement = null; });
    this.children = [];
    this.append(...children);
  }

  setAttribute(name, value) {
    const existing = this.attributes.find((attribute) => attribute.name === name);
    if (existing) existing.value = value;
    else this.attributes.push({ name, value });
  }

  addEventListener(name, callback) { this.listeners[name] = callback; }

  dispatch(name) { this.listeners[name]?.(); }

  querySelectorAll(selector) {
    if (selector === ':scope > div.section') return this.children.filter((child) => child.classList.contains('section'));
    if (selector === ':scope > ul > li') return this.children.flatMap((child) => (child.tagName === 'UL' ? child.children : []));
    const descendants = this.children.flatMap((child) => [child, ...child.querySelectorAll('*')]);
    return selector === 'div.block' ? descendants.filter((child) => child.classList.contains('block')) : descendants;
  }
}

const originalWindow = globalThis.window;
const originalDocument = globalThis.document;

function responseFor(block = 'cards', html = 'synthetic section') {
  return {
    schemaVersion: 2,
    demoOnly: true,
    source: 'synthetic-demo',
    optionalPlan: { schemaVersion: 1, blocks: [block] },
    sections: [
      { planIndex: 0, block: PERSONALIZED_HERO, html },
      { planIndex: 1, block, html },
    ],
    omittedSections: [],
  };
}

function findTag(main, tag) {
  return main.querySelectorAll('*').find((node) => node.tagName === tag.toUpperCase());
}

function pageControls(main) {
  const controls = main.querySelectorAll('*').find((node) => node.classList.contains('mock-learner-page-controls'));
  assert.ok(controls);
  return controls;
}

function pageResults(main) {
  const results = main.querySelectorAll('*').find((node) => node.classList.contains('mock-learner-page-results'));
  assert.ok(results);
  return results;
}

function retryButton(main) {
  return findTag(pageControls(main), 'button');
}

function focusRetry(retry) {
  document.body = document.createElement('body');
  retry.focus = () => { document.activeElement = retry; };
  let { hidden } = retry;
  Object.defineProperty(retry, 'hidden', {
    get: () => hidden,
    set: (value) => {
      hidden = value;
      // Native focus resets when the loading state hides the Retry control.
      if (value && document.activeElement === retry) document.activeElement = document.body;
    },
  });
  retry.focus();
}

function controlledSection(section, doc) {
  const outer = doc.createElement('div');
  const block = doc.createElement('div');
  block.className = section.block;
  block.textContent = section.html;
  if (section.block === PERSONALIZED_HERO) {
    const heading = doc.createElement('h1');
    heading.textContent = section.html;
    block.append(heading);
  }
  outer.append(block);
  return outer;
}

beforeEach(() => {
  const location = new URL('http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_001');
  globalThis.window = {
    location,
    matchMedia: () => ({ matches: false, addEventListener: () => {} }),
    history: { replaceState: () => { throw new Error('URL-only learner selection must not rewrite history.'); } },
    hlx: { codeBasePath: '' },
  };
  globalThis.document = { createElement: (tag) => new Element(tag, globalThis.document) };
  mock.method(console, 'warn', () => undefined);
});

afterEach(() => {
  mock.restoreAll();
  globalThis.window = originalWindow;
  globalThis.document = originalDocument;
});

test('new opt-in is local only and preserves the existing custom-demo precedence', () => {
  assert.equal(isMockLearnerPageEnabled(new URL('http://localhost:3000/my-hub?mockLearnerPage=1')), true);
  assert.equal(isMockLearnerPageEnabled(new URL('http://127.0.0.1:3000/my-hub?mockLearnerPage=1')), true);
  assert.equal(isMockLearnerPageEnabled(new URL('https://example.test/my-hub?mockLearnerPage=1')), false);
  assert.equal(isMockLearnerPageEnabled(new URL('http://localhost:3000/my-hub')), false);
  assert.equal(isMockLearnerPageEnabled(new URL('http://localhost:3000/my-hub?learner=DEMO_USER_010')), false);
  assert.equal(isMockLearnerPageEnabled(new URL('http://localhost:3000/my-hub?mockLearnerPage=0&learner=DEMO_USER_004')), false);
  assert.equal(isMockLearnerPageEnabled(new URL('http://localhost:3000/my-hub?mockLearnerPage=1&mockForYou=1')), false);
});

test('all ten URL profiles flow through the existing API utility and reload independently', async () => {
  const expectedIds = Array.from({ length: 10 }, (_, index) => `DEMO_USER_${String(index + 1).padStart(3, '0')}`);
  assert.deepEqual(DEMO_LEARNERS.map(({ id }) => id), expectedIds);
  for (let index = 0; index < DEMO_LEARNERS.length; index += 1) {
    const { id, label } = DEMO_LEARNERS[index];
    window.location = new URL(`http://localhost:3000/my-hub?mockLearnerPage=1&learner=${id}&campaign=demo#learning`);
    const calls = [];
    const main = document.createElement('main');
    // eslint-disable-next-line no-await-in-loop
    const controller = await initMockLearnerPage(main, {
      prepareAssets: async () => ({ decorate: async () => {} }),
      requestPage: (learnerId, options) => requestMockLearnerPage(learnerId, {
        ...options,
        fetchImpl: async (url, requestOptions) => {
          calls.push({ url, options: requestOptions });
          return { ok: true, json: async () => responseFor('cards', `${id}: ${label}`) };
        },
      }),
      parseSection: controlledSection,
    });
    // eslint-disable-next-line no-await-in-loop
    await controller.ready;
    assert.equal(main.dataset.mockLearnerState, 'ready');
    assert.equal(main.querySelectorAll('*').some((node) => node.classList.contains('mock-learner-page-controls')), false);
    assert.equal(pageResults(main).children[0].children[0].textContent, `${id}: ${label}`);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, `http://127.0.0.1:9081/api/mock/learners/${id}/page`);
    assert.equal(calls[0].options.cache, 'no-store');
    assert.equal(calls[0].options.method, 'GET');
    assert.equal(calls[0].options.body, undefined);
    assert.equal(window.location.searchParams.get('campaign'), 'demo');
    assert.equal(window.location.hash, '#learning');
  }
});

test('page utility sends only the learner selection with no-store and cancellation', async () => {
  const controller = new AbortController();
  const calls = [];
  const response = responseFor();
  const result = await requestMockLearnerPage('DEMO_USER_002', {
    signal: controller.signal,
    fetchImpl: async (url, options) => {
      calls.push({ url, options });
      return { ok: true, json: async () => response };
    },
  });
  assert.equal(result, response);
  assert.equal(calls[0].url, 'http://127.0.0.1:9081/api/mock/learners/DEMO_USER_002/page');
  assert.deepEqual(calls[0].options, { method: 'GET', cache: 'no-store', signal: controller.signal });
});

test('page utility rejects unknown learner selection without fetching', async () => {
  let fetched = false;
  await assert.rejects(requestMockLearnerPage('course:1', {
    fetchImpl: async () => { fetched = true; },
  }), /Unknown synthetic/);
  assert.equal(fetched, false);
});

test('API/network/JSON failures are safe UI errors, not raw server diagnostics', async () => {
  await Promise.all([404, 429, 500, 502, 503].map((status) => (
    assert.rejects(requestMockLearnerPage('DEMO_USER_001', {
      fetchImpl: async () => ({ ok: false, status, json: async () => ({ error: 'private provider diagnostic' }) }),
    }), (error) => error instanceof MockLearnerPageError && !error.message.includes('private'))
  )));
  await assert.rejects(requestMockLearnerPage('DEMO_USER_001', {
    fetchImpl: async () => { throw new Error('private network diagnostic'); },
  }), /Unable to reach/);
  await assert.rejects(requestMockLearnerPage('DEMO_USER_001', {
    fetchImpl: async () => ({ ok: true, json: async () => { throw new SyntaxError('private JSON'); } }),
  }), /invalid JSON/);
});

test('response validation preserves repeats/indexed optional omissions while never omitting the mandatory Hero', () => {
  const response = responseFor();
  response.optionalPlan.blocks = ['cards', 'columns', 'cards'];
  response.sections.push({ planIndex: 3, block: 'cards', html: 'another occurrence' });
  response.omittedSections.push({
    planIndex: 2, block: 'columns', status: 'blocked', reason: 'unavailable',
  });
  assert.equal(validateMockLearnerPage(response), response);
  response.optionalPlan.blocks = ['cards'];
  response.sections = [response.sections[0]];
  response.omittedSections = [{
    planIndex: 1, block: 'cards', status: 'empty', reason: 'no_learner_activity',
  }];
  assert.equal(validateMockLearnerPage(response), response);
  response.sections = [];
  assert.throws(() => validateMockLearnerPage(response), MockLearnerPageError);
});

test('response validation rejects unknown blocks, broken indexes, wrong metadata and malformed payloads', () => {
  const changes = [
    (page) => { page.schemaVersion = 1; },
    (page) => { page.demoOnly = false; },
    (page) => { page.source = 'live'; },
    (page) => { page.optionalPlan.blocks[0] = 'hero'; },
    (page) => { page.optionalPlan.blocks[0] = PERSONALIZED_HERO; },
    (page) => { page.sections[0].block = 'header'; },
    (page) => { page.sections[0].planIndex = 1; },
    (page) => { page.sections[0].html = null; },
    (page) => { page.sections[0].extra = true; },
    (page) => { page.sections.push({ ...page.sections[0] }); },
    (page) => { page.sections = []; },
    (page) => {
      page.omittedSections = [{
        planIndex: 1, block: 'columns', status: 'empty', reason: 'no_learner_activity',
      }];
    },
  ];
  changes.forEach((change) => {
    const page = responseFor();
    change(page);
    assert.throws(() => validateMockLearnerPage(page), MockLearnerPageError);
  });
  assert.throws(() => validateMockLearnerPage(null), MockLearnerPageError);
});

test('URL-selected page mounts once, waits for decoration, and keeps EXL shell outside main', async () => {
  const main = document.createElement('main');
  const header = document.createElement('header');
  const footer = document.createElement('footer');
  const calls = [];
  let finishDecoration;
  const assets = { decorate: () => new Promise((resolve) => { finishDecoration = resolve; }) };
  const dependencies = {
    prepareAssets: async () => assets,
    requestPage: async (id) => { calls.push(id); return responseFor(); },
    parseSection: controlledSection,
  };
  const first = initMockLearnerPage(main, dependencies);
  assert.equal(initMockLearnerPage(main, dependencies), first);
  const controller = await first;
  await new Promise((resolve) => { setTimeout(resolve, 0); });
  assert.equal(findTag(main, 'select'), undefined);
  assert.equal(findTag(main, 'h1').textContent, 'Personalized Learning - Synthetic Demo');
  assert.equal(main.dataset.mockLearnerState, 'loading');
  assert.equal(pageResults(main).children.length, 0);
  finishDecoration();
  await controller.ready;
  assert.equal(main.dataset.mockLearnerState, 'ready');
  assert.equal(main.querySelectorAll('*').filter((node) => node.tagName === 'H1').length, 1);
  assert.deepEqual(calls, ['DEMO_USER_001']);
  await controller.load('DEMO_USER_001');
  assert.equal(calls.length, 1);
  assert.equal(header.children.length, 0);
  assert.equal(footer.children.length, 0);
});

test('a URL-selected reload cancels the old request and ignores its later stale result', async () => {
  const main = document.createElement('main');
  const requests = [];
  const controller = await initMockLearnerPage(main, {
    prepareAssets: async () => ({ decorate: async () => {} }),
    requestPage: (id, { signal }) => new Promise((resolve) => {
      requests.push({ id, signal, resolve });
    }),
    parseSection: controlledSection,
  });
  window.location = new URL('http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_002');
  const reloading = controller.load(window.location.searchParams.get('learner'));
  assert.equal(requests[0].signal.aborted, true);
  assert.equal(pageResults(main).children.length, 0);
  requests[1].resolve(responseFor('cards', 'Business result'));
  await reloading;
  assert.equal(pageResults(main).children[0].children[0].textContent, 'Business result');
  requests[0].resolve(responseFor('cards', 'Stale Developer result'));
  await controller.ready;
  assert.equal(pageResults(main).children[0].children[0].textContent, 'Business result');
  assert.equal(window.location.search.includes('learner=DEMO_USER_002'), true);
});

test('a URL-selected reload preserves query flags and ignores earlier delayed decoration', async () => {
  window.location = new URL('http://localhost:3000/my-hub?mockLearnerPage=1&campaign=demo&learner=DEMO_USER_004&learner=DEMO_USER_005#learning');
  let finishEarlierDecoration;
  let earlierDecorationStarted;
  const started = new Promise((resolve) => { earlierDecorationStarted = resolve; });
  let decorations = 0;
  const discarded = [];
  const main = document.createElement('main');
  const controller = await initMockLearnerPage(main, {
    prepareAssets: async () => ({
      dispose: (container) => { discarded.push(container.children.length); },
      decorate: async () => {
        decorations += 1;
        if (decorations === 1) {
          earlierDecorationStarted();
          await new Promise((resolve) => { finishEarlierDecoration = resolve; });
        }
      },
    }),
    requestPage: async (id) => responseFor('cards', id),
    parseSection: controlledSection,
  });
  await started;
  window.location = new URL('http://localhost:3000/my-hub?mockLearnerPage=1&campaign=demo&learner=DEMO_USER_007&learner=DEMO_USER_010#learning');
  await controller.load(window.location.searchParams.get('learner'));
  finishEarlierDecoration();
  await controller.ready;
  assert.equal(main.dataset.mockLearnerState, 'ready');
  assert.equal(pageResults(main).children[0].children[0].textContent, 'DEMO_USER_007');
  assert.deepEqual(window.location.searchParams.getAll('learner'), ['DEMO_USER_007', 'DEMO_USER_010']);
  assert.equal(window.location.searchParams.get('mockLearnerPage'), '1');
  assert.equal(window.location.searchParams.get('campaign'), 'demo');
  assert.equal(window.location.hash, '#learning');
  assert.deepEqual(discarded.filter(Boolean), [2]);
});

test('API and parsing failures show retry, clear results, and do not fabricate an EDS fallback', async () => {
  const main = document.createElement('main');
  let calls = 0;
  let invalidHtml = false;
  const controller = await initMockLearnerPage(main, {
    prepareAssets: async () => ({ decorate: async () => {} }),
    requestPage: async () => {
      calls += 1;
      if (calls === 1) throw new MockLearnerPageError('Service unavailable.');
      return responseFor();
    },
    parseSection: (...args) => {
      if (invalidHtml) throw new MockLearnerPageError('Invalid response section.');
      return controlledSection(...args);
    },
  });
  await controller.ready;
  const retry = retryButton(main);
  assert.equal(main.dataset.mockLearnerState, 'error');
  assert.equal(retry.hidden, false);
  assert.equal(pageResults(main).children.length, 0);
  retry.dispatch('click');
  await controller.load('DEMO_USER_001');
  assert.equal(main.dataset.mockLearnerState, 'ready');
  assert.equal(main.querySelectorAll('*').some((node) => node.classList.contains('mock-learner-page-controls')), false);
  assert.equal(calls, 2);
  invalidHtml = true;
  await controller.load('DEMO_USER_003');
  assert.equal(main.dataset.mockLearnerState, 'error');
  assert.equal(pageResults(main).children.length, 0);
  assert.equal(retryButton(main).hidden, false);
});

test('failed keyboard Retry restores its focus after the loading state hides it', async () => {
  let calls = 0;
  const main = document.createElement('main');
  const controller = await initMockLearnerPage(main, {
    prepareAssets: async () => ({ decorate: async () => {} }),
    requestPage: async () => {
      calls += 1;
      throw new MockLearnerPageError('Service unavailable.');
    },
  });
  await controller.ready;
  const retry = retryButton(main);
  focusRetry(retry);
  retry.dispatch('click');
  await controller.load('DEMO_USER_001');
  assert.equal(calls, 2);
  assert.equal(main.dataset.mockLearnerState, 'error');
  assert.equal(retry.hidden, false);
  assert.equal(document.activeElement, retry);
});

test('failed Retry does not steal focus moved to another control while loading', async () => {
  let calls = 0;
  let rejectPending;
  const main = document.createElement('main');
  const controller = await initMockLearnerPage(main, {
    prepareAssets: async () => ({ decorate: async () => {} }),
    requestPage: () => {
      calls += 1;
      if (calls === 1) return Promise.reject(new MockLearnerPageError('Service unavailable.'));
      return new Promise((resolve, reject) => { rejectPending = reject; });
    },
  });
  await controller.ready;
  const retry = retryButton(main);
  focusRetry(retry);
  retry.dispatch('click');
  const other = document.createElement('button');
  document.activeElement = other;
  rejectPending(new MockLearnerPageError('Service unavailable.'));
  await controller.load('DEMO_USER_001');
  assert.equal(retry.hidden, false);
  assert.equal(document.activeElement, other);
});

test('Retry reads the current URL without restoring a previous learner or changing the URL', async () => {
  const main = document.createElement('main');
  const calls = [];
  const controller = await initMockLearnerPage(main, {
    prepareAssets: async () => ({ decorate: async () => {} }),
    requestPage: async (id) => {
      calls.push(id);
      if (calls.length === 1) throw new MockLearnerPageError('Service unavailable.');
      return responseFor('cards', id);
    },
    parseSection: controlledSection,
  });
  await controller.ready;
  assert.equal(main.dataset.mockLearnerState, 'error');
  window.location = new URL('http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_010&campaign=demo#learning');
  const { href } = window.location;
  retryButton(main).dispatch('click');
  await controller.load('DEMO_USER_010');
  assert.deepEqual(calls, ['DEMO_USER_001', 'DEMO_USER_010']);
  assert.equal(main.dataset.mockLearnerState, 'ready');
  assert.equal(pageResults(main).children[0].children[0].textContent, 'DEMO_USER_010');
  assert.equal(window.location.href, href);
});

test('an all-omitted page without its mandatory Hero fails safely instead of manufacturing a greeting', async () => {
  const main = document.createElement('main');
  const response = {
    ...responseFor(),
    sections: [],
    omittedSections: [{
      planIndex: 1, block: 'cards', status: 'empty', reason: 'no_learner_activity',
    }],
  };
  const controller = await initMockLearnerPage(main, {
    prepareAssets: async () => ({ decorate: async () => {} }),
    requestPage: async () => response,
    parseSection: () => { throw new Error('No omitted section may be parsed'); },
  });
  await controller.ready;
  assert.equal(main.dataset.mockLearnerState, 'error');
  assert.equal(pageResults(main).children.length, 0);
  assert.equal(findTag(main, 'h1').textContent, 'Personalized Learning - Synthetic Demo');
  assert.equal(retryButton(main).hidden, false);
});

test('missing, invalid, empty and malformed URL learners fail without requesting another profile', async () => {
  const ids = [null, '', ' ', 'DEMO_USER_000', 'DEMO_USER_011', 'DEMO_USER_999', 'DEMO_USER_04', '../mocks/learners.mock.json'];
  for (let index = 0; index < ids.length; index += 1) {
    const id = ids[index];
    window.location = new URL('http://localhost:3000/my-hub?mockLearnerPage=1');
    if (id !== null) window.location.searchParams.set('learner', id);
    let requested = false;
    const main = document.createElement('main');
    // eslint-disable-next-line no-await-in-loop
    const controller = await initMockLearnerPage(main, {
      prepareAssets: async () => ({ decorate: async () => {} }),
      requestPage: async () => { requested = true; },
    });
    // eslint-disable-next-line no-await-in-loop
    await controller.ready;
    assert.equal(requested, false);
    assert.equal(main.dataset.mockLearnerState, 'error');
    const alert = main.querySelectorAll('*').find((node) => node.attributes
      .some(({ name, value }) => name === 'role' && value === 'alert'));
    assert.equal(alert.textContent, 'Unknown or missing synthetic demo learner. Provide a valid learner ID in the URL.');
    assert.equal(retryButton(main).hidden, false);
  }
});

test('repeated learner query parameters retain deterministic first-occurrence selection', async () => {
  const cases = [
    ['learner=DEMO_USER_004&learner=DEMO_USER_010', 'DEMO_USER_004'],
    ['learner=DEMO_USER_010&learner=DEMO_USER_004', 'DEMO_USER_010'],
    ['learner=DEMO_USER_007&learner=DEMO_USER_007', 'DEMO_USER_007'],
    ['learner=DEMO_USER_005&learner=invalid', 'DEMO_USER_005'],
    ['learner=invalid&learner=DEMO_USER_005', null],
    ['learner=&learner=DEMO_USER_005', null],
  ];
  for (let index = 0; index < cases.length; index += 1) {
    const [query, expected] = cases[index];
    window.location = new URL(`http://localhost:3000/my-hub?mockLearnerPage=1&${query}`);
    const calls = [];
    const main = document.createElement('main');
    // eslint-disable-next-line no-await-in-loop
    const controller = await initMockLearnerPage(main, {
      prepareAssets: async () => ({ decorate: async () => {} }),
      requestPage: async (id) => { calls.push(id); return responseFor('cards', id); },
      parseSection: controlledSection,
    });
    // eslint-disable-next-line no-await-in-loop
    await controller.ready;
    assert.deepEqual(calls, expected ? [expected] : []);
    assert.equal(main.dataset.mockLearnerState, expected ? 'ready' : 'error');
    if (expected) assert.equal(pageResults(main).children[0].children[0].textContent, expected);
  }
});

test('a decoration failure never marks the page ready or displays partial content', async () => {
  const main = document.createElement('main');
  const controller = await initMockLearnerPage(main, {
    prepareAssets: async () => ({ decorate: async () => { throw new Error('Decoration failed'); } }),
    requestPage: async () => responseFor(),
    parseSection: controlledSection,
  });
  await controller.ready;
  assert.equal(main.dataset.mockLearnerState, 'error');
  assert.equal(pageResults(main).children.length, 0);
});

test('invalid mandatory Hero parsing rejects the entire otherwise valid page and retains the error H1', async () => {
  const main = document.createElement('main');
  let heroAttempts = 0;
  let optionalAttempts = 0;
  let decorations = 0;
  const controller = await initMockLearnerPage(main, {
    prepareAssets: async () => ({ decorate: async () => { decorations += 1; } }),
    requestPage: async () => responseFor(),
    parseSection: (section, doc) => {
      if (section.block === PERSONALIZED_HERO) {
        heroAttempts += 1;
        throw new MockLearnerPageError('Invalid mandatory Hero.');
      }
      optionalAttempts += 1;
      return controlledSection(section, doc);
    },
  });
  await controller.ready;
  assert.equal(heroAttempts, 1);
  assert.equal(optionalAttempts, 0);
  assert.equal(decorations, 0);
  assert.equal(main.dataset.mockLearnerState, 'error');
  assert.equal(pageResults(main).children.length, 0);
  assert.equal(findTag(main, 'h1').textContent, 'Personalized Learning - Synthetic Demo');
});

test('explicit empty optional plan permits only the supplied mandatory Hero, never frontend insertion', () => {
  const response = responseFor();
  response.optionalPlan.blocks = [];
  response.sections = [response.sections[0]];
  assert.equal(validateMockLearnerPage(response), response);
  response.sections = [];
  assert.throws(() => validateMockLearnerPage(response), MockLearnerPageError);
});

test('asset preparation failure is explicit and retry prepares assets before making a page request', async () => {
  const main = document.createElement('main');
  let preparations = 0;
  let requests = 0;
  const controller = await initMockLearnerPage(main, {
    prepareAssets: async () => {
      preparations += 1;
      if (preparations === 1) throw new Error('CSS failed to load');
      return { decorate: async () => {} };
    },
    requestPage: async () => { requests += 1; return responseFor(); },
    parseSection: controlledSection,
  });
  await controller.ready;
  assert.equal(main.dataset.mockLearnerState, 'error');
  assert.equal(requests, 0);
  retryButton(main).dispatch('click');
  await controller.load('DEMO_USER_001');
  assert.equal(preparations, 2);
  assert.equal(requests, 1);
  assert.equal(main.dataset.mockLearnerState, 'ready');
});

test('ordinary, nonlocal and custom-demo URLs never mount the dashboard shell or request a page', async () => {
  const urls = [
    'http://localhost:3000/my-hub',
    'http://localhost:3000/my-hub?learner=DEMO_USER_010',
    'http://localhost:3000/my-hub?mockLearnerPage=1&mockForYou=1&learner=DEMO_USER_010',
    'https://example.test/my-hub?mockLearnerPage=1&learner=DEMO_USER_010',
  ];
  for (let index = 0; index < urls.length; index += 1) {
    window.location = new URL(urls[index]);
    const main = document.createElement('main');
    // eslint-disable-next-line no-await-in-loop
    await assert.rejects(initMockLearnerPage(main, {
      prepareAssets: async () => { throw new Error('Must not prepare demo assets'); },
      requestPage: async () => { throw new Error('Must not request a synthetic page'); },
    }), /local opt-in only/);
    assert.equal(main.children.length, 0);
    assert.equal(main.dataset.mockLearnerState, undefined);
  }
});

test('the shell preserves one mandatory plus five optional occurrences and repeats without injecting another Hero', async () => {
  const names = [PERSONALIZED_HERO, 'cards', 'columns', 'learning-stats', 'cards', 'columns'];
  const main = document.createElement('main');
  const controller = await initMockLearnerPage(main, {
    prepareAssets: async () => ({ decorate: async () => {} }),
    requestPage: async () => ({
      ...responseFor(),
      optionalPlan: { schemaVersion: 1, blocks: names.slice(1) },
      sections: names.map((block, planIndex) => ({ block, planIndex, html: `Source occurrence ${planIndex}` })),
    }),
    parseSection: controlledSection,
  });
  await controller.ready;
  assert.equal(main.dataset.mockLearnerState, 'ready');
  const renderedNames = pageResults(main).children
    .map((section) => section.children[0].className);
  assert.deepEqual(renderedNames, names);
  assert.equal(pageResults(main).children.length, 6);
  const heroes = main.querySelectorAll('*')
    .filter((node) => node.classList.contains(PERSONALIZED_HERO));
  assert.equal(heroes.length, 1);
  const shells = main.querySelectorAll('*')
    .filter((node) => node.classList.contains('mock-my-hub-shell'));
  assert.equal(shells.length, 1);
});

test('local asset preparation completes before shell mutation and reused decorators never resolve remote assets', async () => {
  const calls = [];
  const decorateCounts = new Map();
  const eds = {
    loadCSS: async (url) => { calls.push(`css:${url}`); },
    loadSection: async (section) => {
      const block = section.children[0];
      assert.equal(block.dataset.blockStatus, 'loaded');
      section.dataset.sectionStatus = 'loaded';
      calls.push('section-ready');
    },
  };
  const decorateMain = (staging) => {
    staging.children.forEach((section) => {
      section.className = 'section';
      const block = section.children[0];
      if (!block.dataset.blockStatus) {
        block.dataset.blockName = block.className;
        block.classList.add('block');
        block.dataset.blockStatus = 'initialized';
      }
    });
  };
  const assets = await prepareLocalEdsAssets({
    eds,
    decorateMain,
    importBlock: async (name) => {
      calls.push(`import:${name}`);
      if (name === 'hero') return {};
      return {
        default: (block) => {
          decorateCounts.set(block, (decorateCounts.get(block) || 0) + 1);
          if (name === 'cards') {
            const list = document.createElement('ul');
            block.children.forEach(() => list.append(document.createElement('li')));
            block.replaceChildren(list);
          } else block.classList.add('columns-3-cols');
        },
      };
    },
  });
  assert.equal(calls.filter((call) => call.startsWith('css:')).length, 14);
  assert.equal(calls.filter((call) => call.startsWith('import:')).length, 12);
  calls.push('remote-shell-started');
  window.hlx.codeBasePath = 'https://remote-shell.example.test';
  const staging = document.createElement('div');
  const cards = controlledSection({ block: 'cards', html: '' }, document);
  cards.children[0].append(document.createElement('div'));
  const columns = controlledSection({ block: 'columns', html: '' }, document);
  columns.children[0].append(document.createElement('div'));
  staging.append(cards, columns);
  await assets.decorate(staging);
  await assets.decorate(staging);
  assert.deepEqual([...decorateCounts.values()], [1, 1]);
  assert.equal(calls.some((call) => call.includes('remote-shell.example.test')), false);
  assert.equal(calls.slice(calls.indexOf('remote-shell-started') + 1).some((call) => /css:|import:/.test(call)), false);
});
