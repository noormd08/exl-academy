import {
  DEMO_LEARNERS, ROLE_DEMO_LEARNERS, MockLearnerPageError, isMockLearnerPageEnabled,
  isCohortPocEnabled,
  requestMockLearnerPage, validateMockLearnerPage, validateAiContentPage, parseMockEdsSection,
} from './mock-learner-page-api.js';
import {
  prepareAiContent, decorateAiContent,
} from './ai-content.js';
import { cleanDisplayCopy } from './learning-block-utils.js';
import requestGuideStream, { GuideRetryableError } from './guide-stream.js';
import { bindAdaptiveHandoff } from './adaptive-presentation.js';
import prepareLocalEdsAssets from './mock-learner-eds.js';
import createMockMyHubShell from './mock-my-hub-shell.js';
import { pageContext } from './page-context.js';
import {
  bindCohortHandoff, validateCohortCandidates,
  createCohortLoadingSection,
} from './cohort-presentation.js';

const instances = new WeakMap();
const OPTIONAL_BLOCK_WIDTHS = Object.freeze({
  hero: 'wide',
  'learning-spotlight': 'wide',
  'continue-learning': 'wide',
  'recommended-learning': 'wide',
  'learning-path': 'wide',
  cards: 'medium',
  columns: 'medium',
  'skills-development': 'medium',
  'learning-stats': 'compact',
  achievements: 'compact',
  'explore-categories': 'compact',
});

function waitForGuideRetry(signal) {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(signal.reason);
      return;
    }
    let timer;
    const abort = () => {
      clearTimeout(timer);
      reject(signal.reason);
    };
    timer = setTimeout(() => {
      signal.removeEventListener('abort', abort);
      resolve();
    }, 750);
    signal.addEventListener('abort', abort, { once: true });
  });
}

function element(doc, tag, text, className) {
  const node = doc.createElement(tag);
  if (text) node.textContent = cleanDisplayCopy(text);
  if (className) node.className = className;
  return node;
}

function groupAdjacentAiSections(staging, doc) {
  const sections = [];
  let adjacent = [];
  const flush = () => {
    if (adjacent.length > 1) {
      const group = element(doc, 'div', '', 'mock-learner-adaptive-group');
      group.append(...adjacent);
      sections.push(group);
    } else sections.push(...adjacent);
    adjacent = [];
  };
  [...staging.children].forEach((section) => {
    if (['medium', 'compact'].includes(section.dataset.layoutWidth)) adjacent.push(section);
    else {
      flush();
      sections.push(section);
    }
  });
  flush();
  staging.replaceChildren(...sections);
}

async function mount(main, dependencies) {
  if (!isMockLearnerPageEnabled(window.location)) throw new Error('Page integration is local opt-in only.');
  const doc = main.ownerDocument || document;
  const cohortPoc = isCohortPocEnabled(window.location);
  const prepareAssets = dependencies.prepareAssets || (() => (
    prepareLocalEdsAssets({
      decorateMain: dependencies.decorateMain,
      ...(cohortPoc ? {
        decorateSuggestedCohorts: async (module, block) => {
          const { createCohortPocResolver } = await import('./cohort-poc-metadata.js');
          module.createSuggestedCohortsDecorator(createCohortPocResolver())(block);
        },
      } : {}),
    })
  ));
  const requestPage = dependencies.requestPage || requestMockLearnerPage;
  const requestStream = dependencies.requestStream || requestGuideStream;
  const parseSection = dependencies.parseSection || parseMockEdsSection;
  const aiMode = new URLSearchParams(window.location.search).get('aiContent') === '1';
  const guideStream = new URLSearchParams(window.location.search).get('guideStream');
  const guideMode = ['0', '1'].includes(guideStream);
  const controls = element(doc, 'div', '', 'section mock-learner-page-controls');
  controls.dataset.sectionStatus = 'loaded';
  const cohortPocNotice = cohortPoc
    ? element(
      doc,
      'p',
      'Demo metadata: mock cohort images and product associations only.',
      'cohort-poc-notice',
    )
    : null;
  if (cohortPocNotice) {
    cohortPocNotice.setAttribute('role', 'note');
    const pocLabel = 'Demo metadata: ';
    cohortPocNotice.textContent = `${pocLabel}mock cohort images and product associations only.`;
  }
  const wrapper = element(doc, 'div', '', 'default-content-wrapper');
  const status = element(doc, 'p', 'Planning your learner page...');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  const skeleton = element(doc, 'div', '', 'mock-learner-skeleton');
  skeleton.setAttribute('aria-hidden', 'true');
  const skeletonHeading = element(doc, 'div', '', 'mock-learner-skeleton-heading mock-learner-skeleton-shape');
  const skeletonCards = element(doc, 'div', '', 'mock-learner-skeleton-cards');
  for (let index = 0; index < 3; index += 1) {
    const card = element(doc, 'div', '', 'mock-learner-skeleton-card');
    card.append(
      element(doc, 'div', '', 'mock-learner-skeleton-image mock-learner-skeleton-shape'),
      element(doc, 'div', '', 'mock-learner-skeleton-line mock-learner-skeleton-shape'),
      element(doc, 'div', '', 'mock-learner-skeleton-line mock-learner-skeleton-shape'),
    );
    skeletonCards.append(card);
  }
  skeleton.append(skeletonHeading, skeletonCards);
  const retry = element(doc, 'button', 'Retry', 'button secondary');
  retry.type = 'button';
  retry.hidden = true;
  const results = element(doc, 'div', '', 'mock-learner-page-results');
  wrapper.append(status, skeleton, retry);
  controls.append(wrapper);
  const { root, content, setGreeting } = createMockMyHubShell(doc, window);
  content.append(controls, results);
  main.replaceChildren(root);
  main.dataset.mockLearnerState = 'idle';
  main.setAttribute('aria-busy', 'false');

  let assets;
  let generation = 0;
  let pending;
  let selectedId;
  let active;
  function clearResults() {
    assets?.dispose?.(results);
    results.replaceChildren();
  }
  function fail(message, preserve = false) {
    if (!preserve) {
      clearResults();
      setGreeting();
    }
    main.dataset.mockLearnerState = 'error';
    main.setAttribute('aria-busy', 'false');
    if (preserve) skeleton.hidden = true;
    status.setAttribute('role', 'alert');
    status.textContent = cleanDisplayCopy(message);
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
    setGreeting();
    clearResults();
    if (guideMode && content.contains(controls)) controls.remove();
    if (!content.contains(controls)) content.prepend(controls);
    wrapper.replaceChildren(status, skeleton, retry);
    retry.hidden = true;
    skeleton.hidden = false;
    main.dataset.mockLearnerState = 'loading';
    main.setAttribute('aria-busy', 'true');
    status.setAttribute('role', 'status');
    status.textContent = 'Planning your learner page...';
    let staging;
    let cohortCandidates = null;
    let cohortLoading;
    try {
      if (new URLSearchParams(window.location.search).get('contextGuide') === '1') {
        throw new MockLearnerPageError('Context guide mode is no longer available.');
      }
      const learners = (aiMode || guideMode) ? ROLE_DEMO_LEARNERS : DEMO_LEARNERS;
      if (!learners.some(({ id }) => id === learnerId)) {
        throw new MockLearnerPageError('Unknown or missing learner. Provide a valid learner ID in the URL.');
      }
      pageContext.selectLearner(learnerId);
      if (!assets) {
        try {
          assets = await prepareAssets();
        } catch {
          throw new MockLearnerPageError('Unable to load local EDS assets. Reload the page or retry.');
        }
      }
      if (current !== generation) return;
      if (guideMode) {
        let receivedSection = false;
        const guideSections = new Map();
        const attemptBlocks = new Set();
        const onSection = async (event) => {
          if (current !== generation || signal.aborted) return;
          staging = doc.createElement('div');
          const node = parseSection(event, doc);
          if (['continue-learning', 'recommended-learning', 'learning-path',
            'recommended-learnings', 'personalized-learning-paths'].includes(event.block)) {
            bindAdaptiveHandoff(node.querySelector(`.${event.block}`), event.block, event.adaptivePresentation);
          }
          if (event.block === 'suggested-cohorts' && cohortCandidates !== null) {
            bindCohortHandoff(
              node.querySelector('.suggested-cohorts'),
              cohortCandidates,
              event.cohortPresentation,
              { requireSelection: true },
            );
          }
          node.dataset.composition = 'ai-selected';
          node.dataset.layoutWidth = OPTIONAL_BLOCK_WIDTHS[event.block] || 'full';
          staging.append(node);
          await assets.decorate(staging);
          if (current !== generation || signal.aborted) {
            assets.dispose?.(staging);
            staging = null;
            return;
          }
          const nodes = [...staging.children];
          const previous = guideSections.get(event.block);
          if (previous) {
            const siblings = [...results.children];
            const index = siblings.indexOf(previous[0]);
            previous.forEach((sectionNode) => assets.dispose?.(sectionNode));
            siblings.splice(index, previous.length, ...nodes);
            results.replaceChildren(...siblings);
          } else results.append(...nodes);
          if (event.block === 'suggested-cohorts') {
            cohortLoading?.remove();
            cohortLoading = null;
          } else if (cohortLoading) results.append(cohortLoading);
          guideSections.set(event.block, nodes);
          attemptBlocks.add(event.block);
          staging = null;
          if (!receivedSection) {
            controls.remove();
            content.append(controls);
            receivedSection = true;
          }
          const greeting = results.querySelector('.personalized-hero-header > h1');
          if (greeting) setGreeting(greeting.textContent);
          status.textContent = '';
        };
        const onCohortCandidates = (items) => {
          if (current === generation && !signal.aborted) {
            cohortCandidates = validateCohortCandidates(items);
            if (items.length && !cohortLoading && !guideSections.has('suggested-cohorts')) {
              cohortLoading = createCohortLoadingSection(doc);
              results.append(cohortLoading);
              skeleton.remove();
            } else if (!items.length) {
              cohortLoading?.remove();
              cohortLoading = null;
            }
          }
        };
        for (let attempt = 0; attempt < 2; attempt += 1) {
          receivedSection = false;
          attemptBlocks.clear();
          try {
            // eslint-disable-next-line no-await-in-loop
            await requestStream(learnerId, {
              signal,
              onSection,
              stream: guideStream !== '0',
              adaptiveCohorts: true,
              adaptiveLearning: true,
              onCohortCandidates,
            });
            break;
          } catch (error) {
            if (!(error instanceof GuideRetryableError)
              || attempt || signal.aborted || current !== generation) throw error;
            if (cohortCandidates === null) {
              clearResults();
              guideSections.clear();
              setGreeting();
              content.prepend(controls);
            }
            status.textContent = 'Page generation needs another attempt. Retrying...';
            // eslint-disable-next-line no-await-in-loop
            await (dependencies.waitForGuideRetry || waitForGuideRetry)(signal);
            if (signal.aborted || current !== generation) return;
          }
        }
        if (current !== generation || signal.aborted) return;
        cohortLoading?.remove();
        cohortLoading = null;
        if (cohortCandidates !== null) {
          guideSections.forEach((nodes, block) => {
            if (!attemptBlocks.has(block)) {
              nodes.forEach((node) => assets.dispose?.(node));
            }
          });
          const orderedNodes = [...attemptBlocks].flatMap((block) => guideSections.get(block));
          results.replaceChildren(
            ...(cohortPocNotice ? [cohortPocNotice] : []),
            ...orderedNodes,
          );
        }
        main.dataset.mockLearnerState = 'ready';
        main.setAttribute('aria-busy', 'false');
        controls.remove();
        return;
      }
      const received = await requestPage(learnerId, {
        signal, ...(aiMode ? { mode: 'synthetic-ai-content' } : {}),
      });
      const aiContent = aiMode ? validateAiContentPage(received) : null;
      const response = aiMode ? aiContent.page : validateMockLearnerPage(received);
      if (current !== generation || signal.aborted) return;
      staging = doc.createElement('div');
      response.sections.forEach((section) => {
        const node = parseSection(section, doc);
        node.dataset.composition = response.defaultPlan.blocks.includes(section.block) ? 'default' : 'ai-selected';
        const width = node.dataset.composition === 'default' ? 'full' : OPTIONAL_BLOCK_WIDTHS[section.block];
        if (!width) throw new MockLearnerPageError(`No layout width is defined for ${section.block}.`);
        node.dataset.layoutWidth = width;
        staging.append(node);
      });
      if (aiContent) prepareAiContent(staging, aiContent);
      await assets.decorate(staging);
      if (current !== generation || signal.aborted) {
        assets.dispose?.(staging);
        return;
      }
      if (aiContent) decorateAiContent(staging, aiContent);
      groupAdjacentAiSections(staging, doc);
      const noticeRole = aiContent?.role.replaceAll('-', ' ');
      const noticeStatus = aiContent?.roleStatus === 'resolved' ? '' : ' (fallback)';
      const noticeText = aiContent
        ? `${noticeRole}${noticeStatus}. Other sections use source-backed data.`
        : '';
      const notice = aiContent ? element(doc, 'p', noticeText, 'ai-content-mode-notice') : null;
      results.replaceChildren(...[
        ...(cohortPocNotice ? [cohortPocNotice] : []),
        ...(notice ? [notice] : []),
        ...staging.children,
      ]);
      const greeting = results.querySelector('.personalized-hero-header > h1');
      if (greeting) setGreeting(greeting.textContent);
      main.dataset.mockLearnerState = response.sections.length ? 'ready' : 'empty';
      main.setAttribute('aria-busy', 'false');
      if (response.sections.length) {
        controls.remove();
      } else {
        status.textContent = 'No sections are available for this learner.';
      }
    } catch (error) {
      if (staging) assets?.dispose?.(staging);
      if (current !== generation || signal.aborted) return;
      cohortLoading?.remove();
      cohortLoading = null;
      // eslint-disable-next-line no-console
      console.warn('[mock-learner-page] Page generation or decoration unavailable.');
      const failureMessage = error instanceof MockLearnerPageError
        ? error.message : 'Unable to load the page. Please retry.';
      fail(
        failureMessage,
        cohortCandidates !== null && results.children.length > 0,
      );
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
  try {
    assets = await prepareAssets();
  } catch {
    // eslint-disable-next-line no-console
    console.warn('[mock-learner-page] Local EDS asset preparation unavailable.');
    fail('Unable to load local EDS assets. Reload the page or retry.');
    return { load, get ready() { return active || Promise.resolve(); } };
  }
  load(learnerIdFromUrl());
  return { load, get ready() { return active || Promise.resolve(); } };
}

/** One controller per main element, even if the integration is mounted twice. */
export default function initMockLearnerPage(main, dependencies = {}) {
  if (!instances.has(main)) instances.set(main, mount(main, dependencies));
  return instances.get(main);
}
