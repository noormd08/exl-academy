/* eslint-env node */
import {
  FACT_LABELS, LEARNING_CELLS, LEARNING_FIELDS, factFields, titleField,
} from '../../scripts/learning-block-utils.js';

function simpleMatch(node, selector) {
  if (selector === '*') return true;
  let rest = selector;
  const attributes = [...rest.matchAll(/\[([\w-]+)(?:="([^"]*)")?\]/g)];
  if (!attributes.every(([, name, value]) => node.hasAttribute(name)
    && (value === undefined || node.getAttribute(name) === value))) return false;
  rest = rest.replace(/\[[^\]]+\]/g, '');
  const classes = [...rest.matchAll(/\.([\w-]+)/g)].map((match) => match[1]);
  if (!classes.every((name) => node.classList.contains(name))) return false;
  rest = rest.replace(/\.[\w-]+/g, '');
  if (rest.startsWith('#')) return node.id === rest.slice(1);
  return !rest || node.tagName.toLowerCase() === rest.toLowerCase();
}

// A dependency-free DOM tree, not a layout or accessibility engine.
class TestElement {
  constructor(tag, doc) {
    this.nodeType = 1;
    this.tagName = tag.toUpperCase();
    this.ownerDocument = doc;
    this.parentElement = null;
    this.childNodes = [];
    this.attrs = new Map();
    this.style = {};
    this.listeners = new Map();
    this.classList = {
      contains: (value) => this.className.split(/\s+/).includes(value),
      add: (...values) => { this.className = [...new Set([...this.className.split(/\s+/).filter(Boolean), ...values])].join(' '); },
      remove: (...values) => { this.className = this.className.split(/\s+/).filter((value) => !values.includes(value)).join(' '); },
    };
    const dataName = (key) => `data-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`;
    this.dataset = new Proxy({}, {
      get: (target, key) => this.getAttribute(dataName(key)) ?? undefined,
      set: (target, key, value) => { this.setAttribute(dataName(key), value); return true; },
    });
  }

  get children() { return this.childNodes.filter((node) => node.nodeType === 1); }

  get attributes() {
    return [...this.attrs].map(([name, value]) => ({ name, nodeName: name, value }));
  }

  get className() { return this.getAttribute('class') || ''; }

  set className(value) { this.setAttribute('class', value); }

  get id() { return this.getAttribute('id') || ''; }

  set id(value) { this.setAttribute('id', value); }

  get hidden() { return this.hasAttribute('hidden'); }

  set hidden(value) { if (value) this.setAttribute('hidden', ''); else this.removeAttribute('hidden'); }

  get textContent() { return this.childNodes.map((node) => node.textContent).join(''); }

  set textContent(value) {
    this.replaceChildren();
    if (String(value)) this.append(this.ownerDocument.createTextNode(value));
  }

  getAttribute(name) { return this.attrs.get(name) ?? null; }

  hasAttribute(name) { return this.attrs.has(name); }

  setAttribute(name, value) { this.attrs.set(name, String(value)); }

  removeAttribute(name) { this.attrs.delete(name); }

  append(...nodes) {
    nodes.forEach((value) => {
      const node = value?.nodeType ? value : this.ownerDocument.createTextNode(value);
      if (node.parentElement) {
        node.parentElement.childNodes.splice(node.parentElement.childNodes.indexOf(node), 1);
      }
      node.parentElement = this;
      this.childNodes.push(node);
    });
  }

  prepend(...nodes) {
    const previous = [...this.childNodes];
    this.replaceChildren(...nodes, ...previous);
  }

  replaceChildren(...nodes) {
    this.childNodes.forEach((node) => { node.parentElement = null; });
    this.childNodes = [];
    this.append(...nodes);
  }

  remove() {
    if (this.parentElement) {
      this.parentElement.childNodes.splice(this.parentElement.childNodes.indexOf(this), 1);
      this.parentElement = null;
    }
  }

  replaceWith(...nodes) {
    if (!this.parentElement) return;
    const parent = this.parentElement;
    const index = parent.childNodes.indexOf(this);
    nodes.forEach((node) => {
      if (node?.nodeType && node.parentElement) {
        node.parentElement.childNodes.splice(node.parentElement.childNodes.indexOf(node), 1);
      }
    });
    parent.childNodes.splice(index, 1, ...nodes);
    nodes.forEach((node) => {
      if (node?.nodeType) node.parentElement = parent;
    });
    this.parentElement = null;
  }

  addEventListener(type, handler, options) {
    this.listeners.set(type, { handler, once: options?.once });
  }

  removeEventListener(type, handler) {
    if (this.listeners.get(type)?.handler === handler) this.listeners.delete(type);
  }

  dispatch(type) {
    const listener = this.listeners.get(type);
    if (listener?.once) this.listeners.delete(type);
    listener?.handler({ type, target: this });
  }

  querySelectorAll(selector) {
    const descendants = this.children.flatMap((child) => [child, ...child.querySelectorAll('*')]);
    return descendants.filter((node) => selector.split(',').some((alternative) => {
      const parts = alternative.trim().split(/\s*>\s*/);
      if (parts[0] === ':scope') {
        let current = node;
        for (let index = parts.length - 1; index > 0; index -= 1) {
          if (!current || !simpleMatch(current, parts[index])) return false;
          current = current.parentElement;
        }
        return current === this;
      }
      if (parts.length === 1) return simpleMatch(node, parts[0]);
      return false;
    }));
  }

  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
}

export function createDocument() {
  const doc = { baseURI: 'http://localhost:3000/learning-blocks' };
  doc.createElement = (tag) => new TestElement(tag, doc);
  doc.createTextNode = (value) => ({
    nodeType: 3, textContent: String(value), ownerDocument: doc, parentElement: null,
  });
  doc.body = doc.createElement('body');
  doc.getElementById = (id) => doc.body.querySelector(`#${id}`);
  return doc;
}

export function fixtureCell(doc, value) {
  const cell = doc.createElement('div');
  if (value === null || value === undefined) return cell;
  if (value.nodeType) cell.append(value);
  else if (typeof value === 'object' && Object.hasOwn(value, 'href')) {
    const anchor = doc.createElement('a');
    anchor.setAttribute('href', value.href);
    anchor.textContent = value.label;
    cell.append(anchor);
  } else if (typeof value === 'object' && Object.hasOwn(value, 'src')) {
    const picture = doc.createElement('picture');
    const image = doc.createElement('img');
    image.setAttribute('src', value.src);
    if (Object.hasOwn(value, 'alt')) image.setAttribute('alt', value.alt);
    picture.append(image);
    cell.append(picture);
  } else cell.textContent = Array.isArray(value) ? value.join(',') : String(value);
  return cell;
}

export function rawBlock(name, items, doc = createDocument()) {
  const block = doc.createElement('div');
  block.className = name;
  const intro = doc.createElement('div');
  const cell = doc.createElement('div');
  const heading = doc.createElement('h2');
  heading.textContent = `${name} contract fixture`;
  cell.append(heading);
  intro.append(cell);
  block.append(intro);
  items.forEach((item) => {
    const row = doc.createElement('div');
    if (name === 'learning-stats') {
      LEARNING_FIELDS[name].forEach((field) => row.append(fixtureCell(doc, item[field])));
    } else {
      const content = doc.createElement('div');
      const title = doc.createElement('h3');
      title.textContent = item[titleField(name)] ?? '';
      content.append(title);
      if (item.description) {
        const description = doc.createElement('p');
        description.textContent = item.description;
        content.append(description);
      }
      const facts = doc.createElement('div');
      factFields(name).forEach((field) => {
        if (!Object.hasOwn(item, field)) return;
        const paragraph = doc.createElement('p');
        const label = doc.createElement('strong');
        label.textContent = `${FACT_LABELS[field]}:`;
        paragraph.append(label);
        const value = item[field];
        if (value !== null && value !== undefined) {
          paragraph.append(doc.createTextNode(' '));
          if (value.nodeType) paragraph.append(value);
          else paragraph.append(doc.createTextNode(Array.isArray(value) ? value.join(',') : value));
        }
        facts.append(paragraph);
      });
      const actions = doc.createElement('div');
      ['action', 'secondaryAction'].forEach((field) => {
        if (item[field]) actions.append(...fixtureCell(doc, item[field]).childNodes);
      });
      row.append(content, facts, fixtureCell(doc, item[LEARNING_CELLS[name][2]]), actions);
    }
    block.append(row);
  });
  return block;
}

export function snapshot(node) {
  if (node.nodeType === 3) return node.textContent;
  return {
    tag: node.tagName,
    attributes: [...node.attrs],
    children: node.childNodes.map(snapshot),
  };
}
