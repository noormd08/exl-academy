import { pageContext } from './page-context.js';
import { resolveApiOrigin } from './api-config.js';
import { cleanDisplayCopy } from './learning-block-utils.js';

export const BANNER = Object.freeze({
  heading: 'Keep building your next capability.',
  description: 'Explore more learning options, review related cohorts and continue developing skills that support your goals.',
});
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const STATUS_LABELS = { COMPLETED: 'Completed', IN_PROGRESS: 'In progress', UPCOMING: 'Upcoming' };
const ROUTE = /^\/(cohort|course)\/(\d{6})$/;
const PLURAL = { cohort: 'cohorts', course: 'courses' };

export function detailRoute(pathname) {
  const match = typeof pathname === 'string' ? pathname.match(ROUTE) : null;
  return match ? { type: match[1], id: match[2] } : null;
}

export function formatDate(value) {
  const [year, month, day] = value.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

export const statusLabel = (status) => STATUS_LABELS[status] || status;

export function el(doc, tag, className, text) {
  const node = doc.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = cleanDisplayCopy(text);
  return node;
}

export function list(doc, items, className = 'detail-list') {
  const ul = el(doc, 'ul', className);
  items.forEach((item) => ul.append(el(doc, 'li', '', item)));
  return ul;
}

export function section(doc, heading, ...children) {
  const node = el(doc, 'section', 'detail-section');
  node.append(el(doc, 'h2', '', heading), ...children);
  return node;
}

export function link(doc, href, text, className = 'detail-link') {
  const anchor = el(doc, 'a', className, text);
  anchor.setAttribute('href', href);
  return anchor;
}

export function chips(doc, items) {
  const ul = el(doc, 'ul', 'detail-chips');
  const seen = new Set();
  items.filter((item) => {
    const key = item.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).forEach((item) => ul.append(el(doc, 'li', '', item)));
  return ul;
}

export function meta(doc, entries) {
  const dl = el(doc, 'dl', 'detail-meta');
  entries.forEach(([term, value]) => {
    const group = el(doc, 'div');
    group.append(el(doc, 'dt', '', term), el(doc, 'dd', '', value));
    dl.append(group);
  });
  return dl;
}

export function breadcrumb(doc, type, title) {
  const nav = el(doc, 'nav', 'detail-breadcrumb');
  nav.setAttribute('aria-label', 'Breadcrumb');
  const ol = el(doc, 'ol');
  const home = el(doc, 'li');
  home.append(link(doc, '/', 'Home', 'detail-crumb-link'));
  const section0 = el(doc, 'li', '', type === 'cohort' ? 'Cohort' : 'Course');
  const current = el(doc, 'li', '', title);
  current.setAttribute('aria-current', 'page');
  ol.append(home, section0, current);
  nav.append(ol);
  return nav;
}

export function banner(doc) {
  const node = el(doc, 'aside', 'detail-banner');
  node.append(el(doc, 'h2', '', BANNER.heading), el(doc, 'p', '', BANNER.description));
  return node;
}

export function stateMessage(doc, kind, type) {
  const messages = {
    loading: `Loading ${type} details...`,
    'not-found': `This ${type} could not be found.`,
    error: `The ${type} details could not be loaded. Check that the local service is running.`,
  };
  const node = el(doc, 'p', `detail-state detail-state-${kind}`, messages[kind]);
  node.setAttribute('role', kind === 'loading' ? 'status' : 'alert');
  return node;
}

export async function fetchDetail(type, id, { fetchImpl = fetch, signal } = {}) {
  try {
    const response = await fetchImpl(`${resolveApiOrigin()}/api/mock/${PLURAL[type]}/${id}`, {
      method: 'GET', headers: { Accept: 'application/json' }, signal,
    });
    if (response.status === 404) return { status: 'not-found' };
    if (!response.ok) return { status: 'error' };
    const data = await response.json();
    if (!data || data.demoOnly !== true || data.entityType !== type || !data[type]
      || String(data[type].id) !== id) return { status: 'error' };
    return { status: 'ok', data };
  } catch {
    return { status: 'error' };
  }
}

/**
 * Shared block lifecycle: read the route ID, fetch, render, and keep the page-context
 * entry in step with whether verified synthetic details were actually shown.
 */
export async function loadDetailBlock(block, type, render, {
  doc = block.ownerDocument, pathname = window.location.pathname, fetchImpl, manager = pageContext,
} = {}) {
  const route = detailRoute(pathname);
  block.textContent = '';
  if (!route || route.type !== type) {
    block.append(stateMessage(doc, 'not-found', type));
    return 'not-found';
  }
  block.setAttribute('aria-busy', 'true');
  block.append(stateMessage(doc, 'loading', type));
  const result = await fetchDetail(type, route.id, { fetchImpl });
  block.textContent = '';
  block.removeAttribute('aria-busy');
  if (result.status !== 'ok') {
    block.append(stateMessage(doc, result.status, type));
    if (result.status === 'not-found') manager.discardPage(pathname);
    return result.status;
  }
  render(doc, block, result.data);
  manager.enrichPage(pathname, result.data[type].title);
  return 'ok';
}

/** Replaces the 404 shell content with the single reusable template block for the route. */
export function mountDetailRoute(main, pathname, doc = main.ownerDocument) {
  const route = detailRoute(pathname);
  if (!route) return false;
  const blockName = `${route.type}-detail`;
  const block = el(doc, 'div', blockName);
  const wrapper = el(doc, 'div');
  wrapper.append(block);
  main.textContent = '';
  main.classList.remove('error');
  main.append(wrapper);
  return true;
}
