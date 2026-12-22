export const PAGE_CONTEXT_KEY = 'exl-academy:page-context:v1';
export const MAX_PAGE_CONTEXTS = 5;

const ROUTES = Object.freeze({
  '/learning-blocks': { pageType: 'learning-blocks-preview', title: 'New learning blocks' },
  '/course-outline-preview': {
    pageType: 'course-outline-preview', title: 'Course Outline preview',
  },
});
const DETAIL_ROUTES = Object.freeze({ cohort: /^\/cohort\/(\d{6})$/, course: /^\/course\/(\d{6})$/ });
const PAGE_KEYS = ['path', 'pageType', 'entityType', 'entityId', 'detailsStatus', 'title', 'visitedAt', 'source'];
const MAX_TITLE = 120;
const MAX_AGE = 90 * 24 * 60 * 60 * 1000;
const FUTURE_SKEW = 5 * 60 * 1000;
export function routeFor(path) {
  if (typeof path !== 'string') return undefined;
  if (Object.hasOwn(ROUTES, path)) return ROUTES[path];
  const type = Object.keys(DETAIL_ROUTES).find((key) => DETAIL_ROUTES[key].test(path));
  if (!type) return undefined;
  return { pageType: type, entityType: type, entityId: path.match(DETAIL_ROUTES[type])[1] };
}
const validLearner = (id) => /^DEMO_USER_(?:00[1-9]|010|01[1-4](?:_1)?)$/.test(id);
const emptyState = () => ({
  schemaVersion: 1, activeLearnerId: null, currentPath: null, histories: {},
});

function normalizePage(page, now = Date.now(), allowLegacyHub = false) {
  if (!page || typeof page !== 'object' || Array.isArray(page)
    || Object.keys(page).some((key) => !PAGE_KEYS.includes(key))) return null;
  const route = routeFor(page.path)
    || (allowLegacyHub && page.path === '/for-you' ? { pageType: 'my-hub' } : undefined);
  if (!route || route.pageType !== page.pageType || page.source !== 'browser-observed'
    || typeof page.visitedAt !== 'string') return null;
  const time = Date.parse(page.visitedAt);
  if (!Number.isFinite(time) || new Date(time).toISOString() !== page.visitedAt
    || time < now - MAX_AGE || time > now + FUTURE_SKEW) return null;
  const base = { path: page.path, pageType: page.pageType };
  if (route.entityId) {
    const titled = page.detailsStatus === 'available';
    if (page.entityType !== route.entityType || page.entityId !== route.entityId
      || !['available', 'unavailable'].includes(page.detailsStatus)
      || (titled !== (page.title !== undefined))
      || (titled && (typeof page.title !== 'string' || !page.title || page.title.length > MAX_TITLE))) return null;
    return {
      ...base,
      entityType: route.entityType,
      entityId: route.entityId,
      detailsStatus: page.detailsStatus,
      ...(titled ? { title: page.title } : {}),
      visitedAt: page.visitedAt,
      source: 'browser-observed',
    };
  }
  if (page.entityType !== undefined || page.entityId !== undefined
    || page.detailsStatus !== undefined
    || (page.title !== undefined && page.title !== route.title)) return null;
  return {
    ...base,
    ...(page.title === undefined ? {} : { title: page.title }),
    visitedAt: page.visitedAt,
    source: 'browser-observed',
  };
}

export function createPageContextManager({
  storage = () => sessionStorage, now = () => Date.now(),
} = {}) {
  let state;
  let degraded = false;
  function warn() {
    // eslint-disable-next-line no-console
    console.warn('[page-context] Session context unavailable or invalid.');
  }
  function save() {
    if (degraded) return;
    try {
      storage().setItem(PAGE_CONTEXT_KEY, JSON.stringify(state));
    } catch {
      warn();
      degraded = true;
      try {
        storage().removeItem(PAGE_CONTEXT_KEY);
      } catch {
        warn();
      }
    }
  }
  function read(refresh = false) {
    if (state && (!refresh || degraded)) return state;
    let raw;
    try {
      raw = storage().getItem(PAGE_CONTEXT_KEY);
    } catch {
      warn();
      degraded = true;
      state ||= emptyState();
      return state;
    }
    if (!raw) {
      state = emptyState();
      return state;
    }
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.schemaVersion !== 1 || !parsed.histories
        || typeof parsed.histories !== 'object' || Array.isArray(parsed.histories)
        || (parsed.activeLearnerId !== null && !validLearner(parsed.activeLearnerId))
        || (parsed.currentPath !== null && parsed.currentPath !== '/for-you' && !routeFor(parsed.currentPath))
        || (parsed.activeLearnerId === null && parsed.currentPath !== null)
        || Object.keys(parsed).some((key) => !['schemaVersion', 'activeLearnerId', 'currentPath', 'histories'].includes(key))) {
        throw new Error('Invalid session context.');
      }
      const histories = {};
      let migrated = parsed.currentPath === '/for-you';
      Object.entries(parsed.histories).forEach(([id, pages]) => {
        if (!validLearner(id) || !Array.isArray(pages) || pages.length > MAX_PAGE_CONTEXTS) {
          throw new Error('Invalid session history.');
        }
        const valid = pages.map((page) => normalizePage(page, now(), true));
        if (valid.some((page) => !page)) throw new Error('Invalid session page.');
        histories[id] = valid.filter((page) => page.path !== '/for-you');
        if (histories[id].length !== valid.length) migrated = true;
      });
      state = {
        schemaVersion: 1,
        activeLearnerId: parsed.activeLearnerId,
        currentPath: parsed.currentPath === '/for-you' ? null : parsed.currentPath,
        histories,
      };
      if (migrated) save();
    } catch {
      warn();
      state = emptyState();
    }
    return state;
  }
  function selectLearner(id) {
    const current = read();
    const next = validLearner(id) ? id : null;
    if (current.activeLearnerId !== next) {
      current.activeLearnerId = next;
      current.currentPath = null;
      save();
    }
  }
  function recordPage(path, title) {
    const current = read();
    if (!current.activeLearnerId) return;
    const route = routeFor(path);
    if (!route) {
      if (current.currentPath !== null) {
        current.currentPath = null;
        save();
      }
      return;
    }
    const page = normalizePage({
      path,
      pageType: route.pageType,
      ...(route.entityId ? { entityType: route.entityType, entityId: route.entityId, detailsStatus: 'unavailable' } : {}),
      ...(route.title && title === route.title ? { title } : {}),
      visitedAt: new Date(now()).toISOString(),
      source: 'browser-observed',
    }, now());
    if (!page) return;
    const pages = current.histories[current.activeLearnerId] || [];
    const last = pages[pages.length - 1];
    if (last?.path === path && current.currentPath === path) {
      if (last.title === page.title || route.entityId) return;
      pages[pages.length - 1] = { ...page, visitedAt: last.visitedAt };
    } else {
      pages.push(page);
    }
    current.currentPath = path;
    current.histories[current.activeLearnerId] = pages.slice(-MAX_PAGE_CONTEXTS);
    save();
  }
  // Detail pages are recorded on arrival; verified details later mark the same entry available.
  function enrichPage(path, title) {
    const current = read();
    const pages = current.histories[current.activeLearnerId] || [];
    const last = pages[pages.length - 1];
    if (!last || last.path !== path || current.currentPath !== path) return;
    const page = normalizePage({ ...last, detailsStatus: 'available', title }, now());
    if (!page) return;
    pages[pages.length - 1] = page;
    save();
  }
  function discardPage(path) {
    const current = read();
    const pages = current.histories[current.activeLearnerId] || [];
    if (pages[pages.length - 1]?.path !== path || current.currentPath !== path) return;
    pages.pop();
    current.currentPath = null;
    save();
  }
  function getHistory(id) {
    const current = read();
    const pages = current.activeLearnerId === id ? current.histories[id] || [] : [];
    const valid = pages.map((page) => normalizePage(page, now())).filter(Boolean);
    if (valid.length !== pages.length) {
      current.histories[id] = valid;
      save();
    }
    return { schemaVersion: 1, pages: valid };
  }
  function clear() {
    state = emptyState();
    try {
      storage().removeItem(PAGE_CONTEXT_KEY);
    } catch {
      warn();
    }
  }
  return {
    selectLearner,
    recordPage,
    enrichPage,
    discardPage,
    getHistory,
    clear,
    refresh: () => read(true),
  };
}

export const pageContext = createPageContextManager();

export function recordCurrentPage(view, doc, manager = pageContext) {
  if (!['localhost', '127.0.0.1'].includes(view.location.hostname)) return;
  const { pathname, search } = view.location;
  const params = new URLSearchParams(search);
  if (pathname === '/for-you' && params.get('mockLearnerPage') === '1'
    && params.get('mockForYou') !== '1') {
    manager.selectLearner(params.get('learner'));
  }
  manager.recordPage(pathname, doc.querySelector('main h1')?.textContent?.trim());
}

export function startPageContextTracking(view, doc, manager = pageContext) {
  const record = () => recordCurrentPage(view, doc, manager);
  const restore = () => {
    manager.refresh();
    record();
  };
  record();
  view.addEventListener('pageshow', restore);
  view.addEventListener('popstate', restore);
}
