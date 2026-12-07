/* eslint-env node */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import loadExlShell from '../scripts/utils/exl-shell.js';

const origin = 'https://experienceleague-dev.adobe.com';

function environment() {
  const pending = new Map();
  const view = {
    hlx: { codeBasePath: '' },
    setTimeout(callback, milliseconds) {
      assert.equal(milliseconds, 15000);
      const handle = {};
      pending.set(handle, callback);
      return handle;
    },
    clearTimeout(handle) { pending.delete(handle); },
  };
  function block(name) {
    const listeners = new Map();
    const node = {
      ownerDocument: { defaultView: view },
      addEventListener(event, callback, capture) {
        assert.equal(capture, true);
        listeners.set(event, callback);
      },
      removeEventListener(event, callback, capture) {
        assert.equal(capture, true);
        assert.equal(listeners.get(event), callback);
        listeners.delete(event);
      },
      component: null,
      mount() {
        this.component = { localName: `exl-${name}`, parentElement: this };
        return this.component;
      },
      emit(target = this.component) { listeners.get(`${name}-loaded`)?.({ target }); },
      get listenerCount() { return listeners.size; },
    };
    return node;
  }
  return {
    view, block, pending, expire: () => [...pending.values()].forEach((callback) => callback()),
  };
}

test('sequential header/footer loading retains the remote base through delayed component work', async () => {
  const { view, block, pending } = environment();
  const header = block('header');
  const footer = block('footer');
  const reads = [];
  let footerStarted = false;
  const headerReady = loadExlShell(header, {
    name: 'header',
    origin,
    options: { lang: 'en' },
    importModule: async () => ({
      default(target, options) {
        assert.deepEqual(options, { lang: 'en' });
        target.mount();
      },
    }),
  });
  const sequence = headerReady.then(() => loadExlShell(footer, {
    name: 'footer',
    origin,
    importModule: async () => ({
      default(target) {
        footerStarted = true;
        target.mount();
        reads.push(`${view.hlx.codeBasePath}/blocks/footer/exl-footer.css`);
      },
    }),
  }));
  await Promise.resolve();
  assert.equal(footerStarted, false);
  assert.equal(view.hlx.codeBasePath, origin);
  header.emit();
  assert.equal(await headerReady, header.component);
  await Promise.resolve();
  assert.equal(footerStarted, true);
  reads.push(`${view.hlx.codeBasePath}/en/global-fragments/footer.plain.html`);
  assert.equal(view.hlx.codeBasePath, origin);
  footer.emit();
  assert.equal(await sequence, footer.component);
  assert.deepEqual(reads, [
    `${origin}/blocks/footer/exl-footer.css`,
    `${origin}/en/global-fragments/footer.plain.html`,
  ]);
  assert.equal(view.hlx.codeBasePath, '');
  assert.equal(header.listenerCount + footer.listenerCount + pending.size, 0);
});

test('a synchronous loaded event is observed and unrelated component events cannot finish loading', async () => {
  const { view, block } = environment();
  const header = block('header');
  let finish;
  let complete = false;
  const loading = loadExlShell(header, {
    name: 'header',
    origin,
    importModule: async () => ({
      default(target) {
        target.mount();
        target.emit({ localName: 'exl-header', parentElement: {} });
        finish = () => target.emit();
      },
    }),
  }).then(() => { complete = true; });
  await Promise.resolve();
  assert.equal(complete, false);
  assert.equal(view.hlx.codeBasePath, origin);
  finish();
  await loading;
  const footer = block('footer');
  await loadExlShell(footer, {
    name: 'footer',
    origin,
    importModule: async () => ({
      default(target) { target.mount(); target.emit(); },
    }),
  });
  assert.equal(view.hlx.codeBasePath, '');
});

test('a failed remote decorator restores the original base and releases its listener and timeout', async () => {
  const { view, block, pending } = environment();
  view.hlx.codeBasePath = '/original';
  const footer = block('footer');
  await assert.rejects(loadExlShell(footer, {
    name: 'footer',
    origin,
    importModule: async () => ({
      default() { throw new Error('Controlled remote failure'); },
    }),
  }), /Controlled remote failure/);
  assert.equal(view.hlx.codeBasePath, '/original');
  assert.equal(footer.listenerCount + pending.size, 0);
});

test('an absent remote export fails explicitly instead of pretending the shell loaded', async () => {
  const { view, block, pending } = environment();
  await assert.rejects(loadExlShell(block('footer'), {
    name: 'footer', origin, importModule: async () => ({}),
  }), /decorator is unavailable/);
  assert.equal(view.hlx.codeBasePath, '');
  assert.equal(pending.size, 0);
});

test('a missing lifecycle event is bounded, explicit and restores the local base', async () => {
  const {
    view, block, pending, expire,
  } = environment();
  const footer = block('footer');
  const loading = loadExlShell(footer, {
    name: 'footer',
    origin,
    importModule: async () => ({ default(target) { target.mount(); } }),
  });
  const rejected = assert.rejects(loading, /loading lifecycle timed out/);
  await Promise.resolve();
  expire();
  await rejected;
  assert.equal(view.hlx.codeBasePath, '');
  assert.equal(footer.listenerCount + pending.size, 0);
});
