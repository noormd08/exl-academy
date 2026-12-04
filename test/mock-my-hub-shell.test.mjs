/* eslint-env node */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import createMockMyHubShell from '../scripts/mock-my-hub-shell.js';
import { createDocument } from './helpers/learning-dom.js';

function environment() {
  const doc = createDocument();
  const { createElement } = doc;
  doc.createElement = (tag) => {
    const node = createElement(tag);
    node.focus = () => { doc.activeElement = node; };
    node.style.setProperty = (name, value) => { node.style[name] = value; };
    if (tag === 'dialog') {
      node.open = false;
      node.showModal = () => { node.open = true; node.setAttribute('open', ''); };
      node.close = () => {
        node.open = false;
        node.removeAttribute('open');
        node.dispatch('close');
      };
    }
    return node;
  };
  let resize;
  let widthChange;
  let headerHeight = 72;
  const header = doc.createElement('header');
  header.getBoundingClientRect = () => ({ height: headerHeight });
  doc.body.append(header);
  const desktopWidth = {
    matches: false,
    addEventListener: (type, callback) => { assert.equal(type, 'change'); widthChange = callback; },
  };
  const view = {
    location: new URL('http://localhost:3000/my-hub?mockLearnerPage=1&learner=DEMO_USER_004&learner=DEMO_USER_010&keep=demo#learning'),
    matchMedia: (query) => {
      assert.equal(query, '(min-width: 900px)');
      return desktopWidth;
    },
    ResizeObserver: class {
      constructor(callback) { resize = callback; }

      observe(node) {
        this.target = node;
        assert.equal(this.target, header);
      }
    },
  };
  const shell = createMockMyHubShell(doc, view);
  doc.body.append(shell.root);
  return {
    doc,
    view,
    ...shell,
    setDesktop(matches) { desktopWidth.matches = matches; widthChange(); },
    resizeHeader(height) { headerHeight = height; resize(); },
  };
}

test('owned navigation has one real destination, static readable entries and no learner controls', () => {
  const { root, view, content } = environment();
  const links = root.querySelectorAll('a');
  assert.equal(links.length, 2);
  links.forEach((link) => {
    assert.equal(link.textContent, 'My Hub');
    assert.equal(link.getAttribute('aria-current'), 'page');
    assert.equal(link.getAttribute('href'), view.location.href);
  });
  root.querySelectorAll('nav').forEach((nav) => {
    assert.equal(nav.getAttribute('aria-label'), 'My Hub navigation');
    assert.deepEqual(nav.querySelectorAll('.mock-my-hub-static').map((item) => item.textContent), [
      'My Learning', 'My Achievements', 'Premium Search', 'Instructor View', 'Help Center',
    ]);
    assert.equal(nav.querySelectorAll('button').length, 0);
  });
  assert.equal(root.children[0].tagName, 'ASIDE');
  assert.equal(root.children[1], content);
  assert.equal(root.querySelectorAll('select, input, option').length, 0);
  assert.equal(root.querySelectorAll('.block').length, 0);
  assert.equal(root.querySelectorAll('h1').length, 0);
});

test('drawer controls maintain expanded state and focus on open, close and native close events', () => {
  const { doc, root, content } = environment();
  const toggle = content.querySelector('button');
  const dialog = root.querySelector('dialog');
  const close = dialog.querySelector('button');
  assert.equal(toggle.getAttribute('aria-haspopup'), 'dialog');
  assert.equal(toggle.getAttribute('aria-controls'), dialog.id);
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
  toggle.dispatch('click');
  assert.equal(dialog.open, true);
  assert.equal(toggle.getAttribute('aria-expanded'), 'true');
  assert.equal(doc.activeElement, close);
  close.dispatch('click');
  assert.equal(dialog.open, false);
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
  assert.equal(doc.activeElement, toggle);
  toggle.dispatch('click');
  dialog.close();
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
  assert.equal(doc.activeElement, toggle);
});

test('moving an open drawer to desktop closes the modal and focuses visible desktop navigation', () => {
  const {
    doc, root, content, setDesktop,
  } = environment();
  const toggle = content.querySelector('button');
  const dialog = root.querySelector('dialog');
  toggle.dispatch('click');
  setDesktop(true);
  assert.equal(dialog.open, false);
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
  assert.equal(doc.activeElement, root.querySelector('aside').querySelector('a'));
});

test('Escape closes only the owned drawer, returns focus and does not propagate into the global shell', () => {
  const { doc, root, content } = environment();
  const toggle = content.querySelector('button');
  const dialog = root.querySelector('dialog');
  toggle.dispatch('click');
  const event = {
    key: 'Tab',
    defaultPrevented: false,
    propagationStopped: false,
    preventDefault() { this.defaultPrevented = true; },
    stopPropagation() { this.propagationStopped = true; },
  };
  dialog.listeners.get('keydown').handler(event);
  assert.equal(dialog.open, true);
  assert.equal(event.defaultPrevented, false);
  event.key = 'Escape';
  dialog.listeners.get('keydown').handler(event);
  assert.equal(dialog.open, false);
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
  assert.equal(doc.activeElement, toggle);
  assert.equal(event.defaultPrevented, true);
  assert.equal(event.propagationStopped, true);
});

test('Tab and Shift+Tab wrap only at the two meaningful drawer controls', () => {
  const { doc, root, content } = environment();
  const dialog = root.querySelector('dialog');
  const first = dialog.querySelector('button');
  const last = dialog.querySelector('a');
  content.querySelector('button').dispatch('click');
  const event = {
    key: 'Tab',
    shiftKey: false,
    prevented: false,
    preventDefault() { this.prevented = true; },
    stopPropagation() {},
  };
  dialog.listeners.get('keydown').handler(event);
  assert.equal(event.prevented, false);
  last.focus();
  dialog.listeners.get('keydown').handler(event);
  assert.equal(event.prevented, true);
  assert.equal(doc.activeElement, first);
  event.shiftKey = true;
  event.prevented = false;
  dialog.listeners.get('keydown').handler(event);
  assert.equal(event.prevented, true);
  assert.equal(doc.activeElement, last);
  assert.equal(dialog.open, true);
});

test('My Hub links retain the complete current URL without normalizing or changing learner parameters', () => {
  const { root, view } = environment();
  view.location = new URL('http://localhost:3000/my-hub?keep=second&mockLearnerPage=1&learner=DEMO_USER_009&learner=DEMO_USER_001#preserved');
  const { href } = view.location;
  root.querySelectorAll('a').forEach((link) => {
    link.dispatch('click');
    assert.equal(link.getAttribute('href'), href);
  });
  assert.equal(view.location.href, href);
  assert.deepEqual(view.location.searchParams.getAll('learner'), ['DEMO_USER_009', 'DEMO_USER_001']);
});

test('shell-local header offset tracks actual header size and navigation IDs remain unique', () => {
  const {
    doc, root, view, resizeHeader,
  } = environment();
  assert.equal(root.style['--mock-my-hub-header-offset'], '72px');
  resizeHeader(108);
  assert.equal(root.style['--mock-my-hub-header-offset'], '108px');
  const second = createMockMyHubShell(doc, view);
  doc.body.append(second.root);
  const ids = doc.body.querySelectorAll('[id]').map((node) => node.id);
  assert.equal(new Set(ids).size, ids.length);
  [root, second.root].forEach((shell) => {
    const dialog = shell.querySelector('dialog');
    assert.equal(doc.getElementById(dialog.getAttribute('aria-labelledby')).textContent, 'My Hub navigation');
    assert.equal(shell.querySelector('aside').getAttribute('style'), null);
  });
});
