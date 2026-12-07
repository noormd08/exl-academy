import {
  DEMO_LEARNERS, MockLearnerPageError, isMockLearnerPageEnabled,
  requestMockLearnerPage, validateMockLearnerPage, parseMockEdsSection,
} from './mock-learner-page-api.js';
import prepareLocalEdsAssets from './mock-learner-eds.js';
import createMockMyHubShell from './mock-my-hub-shell.js';

const instances = new WeakMap();

function element(doc, tag, text, className) {
  const node = doc.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

async function mount(main, dependencies) {
  if (!isMockLearnerPageEnabled(window.location)) throw new Error('Synthetic page integration is local opt-in only.');
  const doc = main.ownerDocument || document;
  const prepareAssets = dependencies.prepareAssets || (() => (
    prepareLocalEdsAssets({ decorateMain: dependencies.decorateMain })
  ));
  const requestPage = dependencies.requestPage || requestMockLearnerPage;
  const parseSection = dependencies.parseSection || parseMockEdsSection;
  const controls = element(doc, 'div', '', 'section mock-learner-page-controls');
  controls.dataset.sectionStatus = 'loaded';
  const wrapper = element(doc, 'div', '', 'default-content-wrapper');
  const heading = element(doc, 'h1', 'Personalized Learning - Synthetic Demo');
  const intro = element(doc, 'p', 'Fictional profiles and simulated learning activity. This is not a signed-in learner experience.');
  const status = element(doc, 'p', 'Loading local EDS assets...');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  const retry = element(doc, 'button', 'Retry', 'button secondary');
  retry.type = 'button';
  retry.hidden = true;
  const results = element(doc, 'div', '', 'mock-learner-page-results');
  wrapper.append(heading, intro, status, retry);
  controls.append(wrapper);
  const { root, content } = createMockMyHubShell(doc, window);
  content.append(controls, results);
  main.replaceChildren(root);
  main.dataset.mockLearnerState = 'loading';
  main.setAttribute('aria-busy', 'true');

  let assets;
  let generation = 0;
  let pending;
  let selectedId;
  let active;
  function clearResults() {
    assets?.dispose?.(results);
    results.replaceChildren();
  }
  function fail(message) {
    clearResults();
    main.dataset.mockLearnerState = 'error';
    main.setAttribute('aria-busy', 'false');
    status.setAttribute('role', 'alert');
    status.textContent = message;
    retry.hidden = false;
  }
  async function run(learnerId) {
    const retryHadFocus = doc.activeElement === retry;
    generation += 1;
    const current = generation;
    pending?.abort();
    pending = new AbortController();
    const { signal } = pending;
    selectedId = learnerId;
    clearResults();
    wrapper.replaceChildren(heading, intro, status, retry);
    retry.hidden = true;
    main.dataset.mockLearnerState = 'loading';
    main.setAttribute('aria-busy', 'true');
    status.setAttribute('role', 'status');
    status.textContent = 'Planning your synthetic learner page...';
    let staging;
    try {
      if (!DEMO_LEARNERS.some(({ id }) => id === learnerId)) {
        throw new MockLearnerPageError('Unknown or missing synthetic demo learner. Provide a valid learner ID in the URL.');
      }
      if (!assets) assets = await prepareAssets();
      if (current !== generation) return;
      const response = validateMockLearnerPage(await requestPage(learnerId, { signal }));
      if (current !== generation || signal.aborted) return;
      staging = doc.createElement('div');
      response.sections.forEach((section) => staging.append(parseSection(section, doc)));
      await assets.decorate(staging);
      if (current !== generation || signal.aborted) {
        assets.dispose?.(staging);
        return;
      }
      results.replaceChildren(...staging.children);
      wrapper.replaceChildren(intro, status, retry);
      main.dataset.mockLearnerState = response.sections.length ? 'ready' : 'empty';
      main.setAttribute('aria-busy', 'false');
      status.textContent = response.sections.length
        ? `Synthetic learner page ready. ${response.omittedSections.length} sections omitted for unavailable or empty data.`
        : 'No sections are available for this synthetic learner.';
    } catch (error) {
      if (staging) assets?.dispose?.(staging);
      if (current !== generation || signal.aborted) return;
      // eslint-disable-next-line no-console
      console.warn('[mock-learner-page] Page generation or decoration unavailable.');
      fail(error instanceof MockLearnerPageError ? error.message : 'Unable to load the synthetic page. Please retry.');
      if (retryHadFocus && doc.activeElement === doc.body) retry.focus();
    }
  }
  function load(learnerId, force = false) {
    if (learnerId === selectedId && (main.dataset.mockLearnerState === 'loading'
      || (!force && ['ready', 'empty'].includes(main.dataset.mockLearnerState)))) return active;
    active = run(learnerId);
    return active;
  }
  const learnerIdFromUrl = () => new URLSearchParams(window.location.search).get('learner');
  retry.addEventListener('click', () => load(learnerIdFromUrl(), true));
  const initialId = learnerIdFromUrl();
  try {
    assets = await prepareAssets();
  } catch {
    // eslint-disable-next-line no-console
    console.warn('[mock-learner-page] Local EDS asset preparation unavailable.');
    fail('Unable to load local EDS assets. Reload the page or retry.');
  }
  // Returning after asset preparation lets the global shell load while Gemini is pending.
  return { load, ready: assets ? load(initialId) : Promise.resolve() };
}

/** One controller/initial request per main element, even if the integration is mounted twice. */
export default function initMockLearnerPage(main, dependencies = {}) {
  if (!instances.has(main)) instances.set(main, mount(main, dependencies));
  return instances.get(main);
}
