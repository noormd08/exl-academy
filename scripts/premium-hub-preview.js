import { resolveApiOrigin } from './api-config.js';
import {
  PREMIUM_BLOCKS, bindPremiumHub, validatePremiumHub, requireHub,
} from './premium-hub-data.js';
import { applyWelcome } from '../blocks/cohort-detail-enrolled/cohort-detail-enrolled.js';
import {
  bindCohortHandoff, createCohortFallbackSection, validateCohortCandidates,
} from './cohort-presentation.js';
import { parseMockEdsSection } from './mock-learner-page-api.js';
import requestGuideStream from './guide-stream.js';
import prepareLocalEdsAssets from './mock-learner-eds.js';
import { pageContext } from './page-context.js';
import { bindAdaptiveHandoff } from './adaptive-presentation.js';

const guideRequests = new WeakMap();
const SESSION_KEY = 'exl-academy:premium-preview-session:v1';
const WELCOME_KEY = 'exl-academy:premium-welcome:v2:';
const PREMIUM_HUB_GUIDE_BLOCKS = Object.freeze([
  'suggested-cohorts',
  'continue-learning',
  'recommended-learnings',
  'personalized-learning-paths',
]);
const PREMIUM_HUB_ADAPTIVE_CAPABILITIES = Object.freeze([
  'continueLearningPresentationV1',
  'recommendedLearningsPresentationV1',
  'personalizedLearningPathsPresentationV1',
]);

function previewSession(view) {
  try {
    const storage = view.sessionStorage;
    let id = storage.getItem(SESSION_KEY);
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id || '')) {
      id = crypto.randomUUID();
      storage.setItem(SESSION_KEY, id);
    }
    return { id, storage };
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn(`[premium-hub] Session persistence unavailable: ${error.message}`);
    return null;
  }
}

function welcomeStorage(session, learnerId, value) {
  if (!session) return null;
  try {
    if (value === undefined) return session.storage.getItem(`${WELCOME_KEY}${learnerId}`);
    session.storage.setItem(`${WELCOME_KEY}${learnerId}`, value);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn(`[premium-hub] Welcome persistence unavailable: ${error.message}`);
  }
  return null;
}

async function loadLegacySuggestedCohorts(main, {
  fetchImpl, eds, apiOrigin, signal,
}) {
  const placeholder = main.querySelector('[data-suggested-cohorts-placeholder]');
  if (!placeholder) return;
  try {
    const ids = [
      '168935', '168936', '168937', '168938', '168939',
      '168940', '168941', '168942', '168943', '168944',
    ];
    const responses = await Promise.all(ids.map((id) => fetchImpl(
      `${apiOrigin}/api/mock/cohorts/${id}`,
      { cache: 'no-store', signal },
    )));
    const items = await Promise.all(responses.map(async (response) => {
      requireHub(response.ok, 'Suggested Cohorts could not be loaded.');
      const body = await response.json();
      requireHub(
        body?.schemaVersion === 1 && body.demoOnly === true
        && body.source === 'synthetic-demo' && body.entityType === 'cohort',
        'Invalid synthetic cohort detail.',
      );
      const { cohort } = body;
      if (cohort.status === 'COMPLETED') return null;
      requireHub(
        ['UPCOMING', 'IN_PROGRESS'].includes(cohort.status),
        'Invalid eligible cohort status.',
      );
      return {
        id: cohort.id,
        title: cohort.title,
        description: cohort.shortDescription,
        category: cohort.category,
        duration: `${cohort.duration.value} ${cohort.duration.unit}`,
        status: cohort.status,
      };
    }));
    if (signal.aborted) return;
    const candidates = validateCohortCandidates(items.filter(Boolean));
    const fallback = createCohortFallbackSection(candidates, main.ownerDocument);
    placeholder.replaceWith(fallback);
    eds.decorateSections(main);
    eds.decorateBlocks(main);
    await eds.loadSections(main);
  } catch (error) {
    if (signal.aborted) return;
    placeholder.remove();
    // eslint-disable-next-line no-console
    console.warn(`[premium-hub] Suggested Cohorts unavailable: ${error.message}`);
  }
}

function createGuideLoading(doc) {
  const container = doc.createElement('div');
  container.className = 'premium-guide-loading';
  container.setAttribute('aria-hidden', 'true');
  ['Suggested Cohorts', 'Continue Learning', 'Recommended Learnings', 'Personalized Learning Paths']
    .forEach((title) => {
      const section = doc.createElement('section');
      const heading = doc.createElement('h2');
      heading.textContent = title;
      const cards = doc.createElement('div');
      cards.className = 'premium-guide-loading-cards';
      for (let index = 0; index < 4; index += 1) {
        const card = doc.createElement('div');
        card.className = 'premium-guide-loading-card';
        card.append(doc.createElement('div'), doc.createElement('div'), doc.createElement('div'));
        cards.append(card);
      }
      section.append(heading, cards);
      container.append(section);
    });
  return container;
}

export function isPremiumHubRoute(location) {
  const params = new URLSearchParams(location.search);
  return ['localhost', '127.0.0.1'].includes(location.hostname)
    && /^\/for-you(?:\/|\.html)?$/.test(location.pathname)
    && !['mockForYou', 'mockLearnerPage'].some((mode) => params.get(mode) === '1');
}

async function loadGuideSections(main, {
  learnerId, fetchImpl, eds, signal, session, requestStream = requestGuideStream,
  parseSection = parseMockEdsSection, prepareAssets = prepareLocalEdsAssets,
}) {
  const placeholder = main.querySelector('[data-suggested-cohorts-placeholder]');
  if (!placeholder) return;
  const doc = main.ownerDocument;
  const status = doc.createElement('p');
  status.setAttribute('role', 'status');
  const retry = doc.createElement('button');
  retry.type = 'button';
  retry.textContent = 'Retry';
  retry.hidden = true;
  const loading = createGuideLoading(doc);
  placeholder.replaceChildren(status, retry, loading);
  let generation = 0;
  let displayed;
  let activeRequestId;
  function clearDisplayed() {
    if (!displayed) return;
    displayed.assets.dispose(displayed.container);
    displayed.container.remove();
    displayed = null;
  }
  signal.addEventListener('abort', () => {
    if (activeRequestId) {
      // eslint-disable-next-line no-console
      console.info(`[premium-hub] guide ${activeRequestId} cancelled for ${learnerId}`);
    }
    clearDisplayed();
  }, { once: true });

  async function run() {
    generation += 1;
    const current = generation;
    let candidates = null;
    const sections = [];
    let staging;
    let assets;
    const requestId = crypto.randomUUID();
    activeRequestId = requestId;
    status.setAttribute('role', 'status');
    status.textContent = '';
    retry.hidden = true;
    loading.hidden = false;
    // eslint-disable-next-line no-console
    console.info(`[premium-hub] guide ${requestId} started for ${learnerId}`);
    try {
      pageContext.selectLearner(learnerId);
      await requestStream(learnerId, {
        signal,
        fetchImpl,
        adaptiveCohorts: true,
        adaptiveLearning: true,
        adaptiveLearningCapabilities: PREMIUM_HUB_ADAPTIVE_CAPABILITIES,
        requiredSections: PREMIUM_HUB_GUIDE_BLOCKS,
        requestId,
        ...(session ? { previewSession: session.id } : {}),
        onCohortCandidates: (items) => { candidates = validateCohortCandidates(items); },
        onSection: (event) => {
          if (signal.aborted || current !== generation
            || !PREMIUM_HUB_GUIDE_BLOCKS.includes(event.block)) return;
          const section = parseSection(event, doc);
          if (['continue-learning', 'recommended-learnings', 'personalized-learning-paths']
            .includes(event.block)) {
            bindAdaptiveHandoff(section.querySelector(`.${event.block}`), event.block, event.adaptivePresentation);
          }
          if (event.block === 'suggested-cohorts') {
            requireHub(candidates !== null, 'Suggested Cohorts candidates are unavailable.');
            bindCohortHandoff(
              section.querySelector('.suggested-cohorts'),
              candidates,
              event.cohortPresentation,
              { requireSelection: true },
            );
          }
          sections.push(section);
        },
      });
      if (signal.aborted || current !== generation) return;
      staging = doc.createElement('div');
      staging.className = 'premium-guide-sections';
      staging.append(...sections);
      assets = await prepareAssets({
        eds,
        decorateMain(container) {
          eds.decorateSections(container);
          eds.decorateBlocks(container);
        },
      });
      await assets.decorate(staging);
      if (signal.aborted || current !== generation) {
        assets.dispose(staging);
        return;
      }
      clearDisplayed();
      displayed = { container: staging, assets };
      status.textContent = session ? '' : 'Session storage is unavailable; this layout may change on refresh.';
      placeholder.append(staging);
      // eslint-disable-next-line no-console
      console.info(`[premium-hub] guide ${requestId} completed for ${learnerId}`);
    } catch (error) {
      if (assets && staging) assets.dispose(staging);
      if (signal.aborted || current !== generation) return;
      clearDisplayed();
      status.setAttribute('role', 'alert');
      status.textContent = 'Personalized sections are unavailable. Please retry.';
      retry.hidden = false;
      // eslint-disable-next-line no-console
      console.warn(`[premium-hub] guide ${requestId} unavailable: ${error.message}`);
    } finally {
      if (current === generation) loading.hidden = true;
      if (activeRequestId === requestId) activeRequestId = null;
    }
  }
  retry.addEventListener('click', () => { run(); });
  await run();
}

export default async function loadPremiumHubPreview(main, {
  learnerId, fetchImpl = fetch, eds, apiOrigin = resolveApiOrigin(), requestStream, parseSection,
  prepareGuideAssets,
} = {}) {
  const status = main.ownerDocument.querySelector('[data-premium-status]');
  requireHub(
    ['localhost', '127.0.0.1'].includes(main.ownerDocument.defaultView.location.hostname),
    'Premium My Hub demo is local-only.',
  );
  requireHub(/^DEMO_USER_(?:001|01[1-4](?:_1)?)$/.test(learnerId), 'Choose a supported demo learner.');
  guideRequests.get(main)?.abort();
  const guideController = new AbortController();
  guideRequests.set(main, guideController);
  const base = `${apiOrigin}/api/mock/learners/${learnerId}/premium-hub`;
  const response = await fetchImpl(base, { cache: 'no-store' });
  if (guideController.signal.aborted) return null;
  requireHub(response.ok, 'Premium My Hub demo service is unavailable. Restart the backend.');
  const data = validatePremiumHub(await response.json());
  if (guideController.signal.aborted) return null;
  requireHub(data.learnerId === learnerId, 'Demo learner identity mismatch.');
  const session = previewSession(main.ownerDocument.defaultView);
  const blocks = [...main.querySelectorAll('[data-premium-block]')];
  requireHub(blocks.length === PREMIUM_BLOCKS.length
    && blocks.every((block, index) => block.classList.contains(PREMIUM_BLOCKS[index])), 'Invalid mandatory block composition.');
  blocks.forEach((block) => {
    delete block.dataset.premiumState;
    block.replaceChildren();
    bindPremiumHub(block, data);
  });
  const framework = eds || await import('./aem.js');
  framework.decorateSections(main);
  framework.decorateBlocks(main);
  await framework.loadSections(main);
  if (guideController.signal.aborted) return null;
  const cohortsReady = learnerId === 'DEMO_USER_001'
    ? loadLegacySuggestedCohorts(main, {
      fetchImpl, eds: framework, apiOrigin, signal: guideController.signal,
    })
    : loadGuideSections(main, {
      learnerId,
      fetchImpl,
      eds: framework,
      signal: guideController.signal,
      session,
      requestStream,
      parseSection,
      prepareAssets: prepareGuideAssets,
    });
  requireHub(blocks.every((block) => block.dataset.premiumState === 'ready'), 'Some mandatory sections could not render.');
  main.dataset.premiumState = 'ready';
  main.ownerDocument.body.classList.add('appear');
  if (status) status.textContent = '';
  const hero = blocks[0];
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 35000);
  const welcomeReady = (async () => {
    try {
      const saved = welcomeStorage(session, learnerId);
      if (saved && applyWelcome(hero, { status: 'personalized', text: saved })) return;
      const welcome = await fetchImpl(`${base}/welcome`, { method: 'POST', cache: 'no-store', signal: controller.signal });
      requireHub(welcome.ok, 'Welcome personalization is unavailable.');
      const result = await welcome.json();
      const applied = applyWelcome(hero, result);
      if (applied) welcomeStorage(session, learnerId, result.text);
      if (!applied && status) status.textContent = 'Default welcome retained.';
    } catch (error) {
      applyWelcome(hero, { status: 'fallback' });
      if (status) status.textContent = 'Default welcome retained.';
      // eslint-disable-next-line no-console
      console.warn(`[premium-hub] ${error.message}`);
    } finally { clearTimeout(timeout); }
  })();
  return {
    data,
    welcomeReady,
    cohortsReady,
    sectionsReady: cohortsReady,
  };
}

export function mountPremiumHubPage(main, template) {
  const doc = main.ownerDocument;
  const source = template.querySelector('main[data-premium-preview]');
  const navigation = template.querySelector('.premium-preview-navigation');
  const status = template.querySelector('[data-premium-status]');
  requireHub(source && navigation && status, 'The local My Hub page template is unavailable.');
  const content = doc.importNode(source, true);
  const sidebar = doc.importNode(navigation, true);
  const navToggle = sidebar.querySelector('.nav-toggle');
  sidebar.classList.remove('is-collapsed');
  navToggle?.setAttribute('aria-expanded', 'true');
  navToggle?.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') !== 'true';
    if (expanded) sidebar.classList.remove('is-collapsed');
    else sidebar.classList.add('is-collapsed');
    navToggle.setAttribute('aria-expanded', String(expanded));
  });
  main.replaceChildren(...content.children);
  main.setAttribute('data-premium-preview', '');
  main.before(sidebar, doc.importNode(status, true));
  doc.body.classList.add('premium-hub-preview');
  doc.title = 'My Hub | Premium Learning';
}

export function initPremiumHubPreview(main, options = {}) {
  const doc = main.ownerDocument;
  const view = doc.defaultView;
  const params = new URLSearchParams(view.location.search);
  const learnerId = params.get('learner') ?? 'DEMO_USER_013';
  return loadPremiumHubPreview(main, { ...options, learnerId });
}

export async function loadPremiumHubRoute(main, { fetchImpl = fetch, eds } = {}) {
  requireHub(isPremiumHubRoute(main.ownerDocument.defaultView.location), 'The local My Hub route is not enabled.');
  const framework = eds || await import('./aem.js');
  await Promise.all([
    framework.loadCSS('/styles/premium-hub-preview.css'),
    framework.loadCSS('/styles/fonts.css'),
  ]);
  const response = await fetchImpl('/drafts/premium-my-hub.html', { cache: 'no-store' });
  requireHub(response.ok, 'The local My Hub page template could not be loaded.');
  const template = new DOMParser().parseFromString(await response.text(), 'text/html');
  mountPremiumHubPage(main, template);
  return initPremiumHubPreview(main, { fetchImpl, eds: framework });
}

if (typeof window !== 'undefined') {
  const main = document.querySelector('main[data-premium-preview]');
  if (main) {
    initPremiumHubPreview(main).catch((error) => {
      const status = document.querySelector('[data-premium-status]');
      status.textContent = error.message;
      status.setAttribute('role', 'alert');
      main.dataset.premiumState = 'unavailable';
      document.body.classList.add('appear');
      // eslint-disable-next-line no-console
      console.error(`[premium-hub] ${error.message}`);
    });
  }
}
