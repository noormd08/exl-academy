import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDocument, rawBlock } from './helpers/learning-dom.js';
import {
  bindPremiumHub, validatePremiumHub, safeHubUrl, PREMIUM_BLOCKS,
} from '../scripts/premium-hub-data.js';
import hero, { applyWelcome } from '../blocks/cohort-detail-enrolled/cohort-detail-enrolled.js';
import outline from '../blocks/learning-program-outline/learning-program-outline.js';
import discussion from '../blocks/cohort-discussion-board-simplified/cohort-discussion-board-simplified.js';
import resources from '../blocks/cohort-resources/cohort-resources.js';
import sandbox from '../blocks/sandbox-access/sandbox-access.js';
import continueLearning from '../blocks/continue-learning/continue-learning.js';
import recommendedLearning from '../blocks/recommended-learning/recommended-learning.js';
import learningPath from '../blocks/learning-path/learning-path.js';
import { ADAPTIVE_CAPABILITIES } from '../scripts/adaptive-presentation.js';
import recommendedLearnings, { dispose as disposeCollection } from '../blocks/recommended-learnings/recommended-learnings.js';
import suggestedCohorts, { dispose as disposeCohorts } from '../blocks/suggested-cohorts/suggested-cohorts.js';
import { createCohortFallbackSection, getCohortHandoff } from '../scripts/cohort-presentation.js';
import requestGuideStream from '../scripts/guide-stream.js';
import loadPremiumHubPreview, {
  isPremiumHubRoute, mountPremiumHubPage, initPremiumHubPreview,
} from '../scripts/premium-hub-preview.js';

function data() {
  return {
    schemaVersion: 1,
    demoOnly: true,
    source: 'synthetic-demo',
    learnerId: 'DEMO_USER_001',
    learner: { id: 'DEMO_USER_001', name: 'Demo <learner>' },
    banner: null,
    cohort: {
      id: 'learningProgram:demo', title: 'Demo cohort', sourceStatus: 'STARTED', progressPercent: 40,
    },
    outline: {
      status: 'ready',
      curriculum: {
        sections: [0, 1, 2, 3].map((index) => ({
          id: `week:${index}`,
          title: `Demo section ${index}`,
          status: 'NOT_STARTED',
          progressPercent: index === 3 ? null : 0,
          lessons: [{
            id: `course:${index}`,
            title: 'Explicit source course',
            status: 'NOT_STARTED',
            progressPercent: 0,
            modules: [{
              id: `module:${index}`,
              title: 'Explicit source module',
              status: 'NOT_STARTED',
              progressPercent: 0,
              access: 'LOCKED',
              action: { href: '/should-not-launch' },
              deliveryFormat: 'On-Demand',
            }],
          }],
        })),
      },
    },
    discussions: {
      status: 'available',
      items: [{
        id: 'demo:discussion', author: 'Demo facilitator', subject: '<img onerror="bad">', description: 'Demo text only.', commentCount: 0,
      }],
      viewAll: null,
    },
    resources: {
      status: 'available',
      items: [{
        id: 'demo:resource', title: 'Demo resource', type: 'TXT', href: '/mocks/premium-hub-guide.txt', download: true,
      }],
    },
    sandbox: {
      status: 'provisioning', title: 'Provisioning in progress.', description: 'Explicit demo status.', ctaLabel: 'Begin', canAccess: false, href: '/must-not-open',
    },
  };
}

function block(name, render, source = data()) {
  const doc = createDocument();
  const target = doc.createElement('div');
  target.className = name;
  bindPremiumHub(target, source);
  render(target);
  return target;
}

test('the reconstructed main page is local-only and preserves explicit earlier demo modes', () => {
  [
    'http://localhost:3000/for-you',
    'http://127.0.0.1:3000/for-you/',
    'http://localhost:3000/for-you.html?learner=DEMO_USER_012',
  ].forEach((url) => assert.equal(isPremiumHubRoute(new URL(url)), true));
  [
    'https://experienceleague.example/for-you',
    'http://localhost:3000/course/123456',
    'http://localhost:3000/for-you?mockForYou=1',
    'http://localhost:3000/for-you?mockLearnerPage=1',
    'http://localhost:3000/for-you?mockLearnerPage=1&aiContent=1',
  ].forEach((url) => assert.equal(isPremiumHubRoute(new URL(url)), false));
});

test('main-page mounting reuses the draft blocks while preserving authored carousels and the site shell', () => {
  const doc = createDocument();
  doc.importNode = (element) => element;
  const header = doc.createElement('header');
  const main = doc.createElement('main');
  const footer = doc.createElement('footer');
  doc.body.append(header, main, footer);
  main.before = (...elements) => doc.body.replaceChildren(header, ...elements, main, footer);
  const placeholder = doc.createElement('div');
  placeholder.className = 'pl-hub';
  const authored = doc.createElement('div');
  const carousel = doc.createElement('div');
  carousel.className = 'card-carousel suggested-cohorts';
  const media = doc.createElement('div');
  media.className = 'media';
  authored.append(carousel, media);
  main.append(placeholder, authored);
  const template = doc.createElement('div');
  const content = doc.createElement('main');
  content.setAttribute('data-premium-preview', '');
  PREMIUM_BLOCKS.forEach((name) => {
    const section = doc.createElement('div');
    const target = doc.createElement('div');
    target.className = name;
    target.setAttribute('data-premium-block', '');
    section.append(target);
    content.append(section);
  });
  const navigation = doc.createElement('aside');
  navigation.className = 'premium-preview-navigation';
  navigation.append(doc.createElement('a'));
  const status = doc.createElement('p');
  status.setAttribute('data-premium-status', '');
  template.append(navigation, status, content);
  mountPremiumHubPage(main, template);
  assert.deepEqual(main.querySelectorAll('[data-premium-block]').map((item) => item.className), PREMIUM_BLOCKS);
  assert.equal(main.children.at(-1), authored);
  assert.equal(carousel.parentElement, authored);
  assert.equal(media.parentElement, authored);
  assert.equal(main.querySelector('.pl-hub'), null);
  assert.equal(doc.body.children[0], header);
  assert.equal(doc.body.children.at(-1), footer);
  assert.equal(navigation.querySelector('a').getAttribute('href'), '/for-you');
  assert.equal(doc.body.classList.contains('premium-hub-preview'), true);
});

test('all five mandatory decorators render independently, preserving the DOM reference class names', () => {
  [hero, outline, discussion, resources, sandbox].forEach((render, index) => {
    const result = block(PREMIUM_BLOCKS[index], render);
    assert.equal(result.dataset.premiumState, 'ready');
    assert.ok(result.children.length > 0);
    const before = result.textContent;
    render(result);
    assert.equal(result.textContent, before);
  });
});

test('hero personalization changes only welcome copy and preserves default/name/progress on failure', () => {
  const result = block(PREMIUM_BLOCKS[0], hero);
  const before = result.querySelector('.cohort-progress-card').textContent;
  assert.equal(result.querySelector('.welcome-learner-name').textContent, 'Demo <learner>');
  assert.equal(applyWelcome(result, { status: 'personalized', text: 'Explore JavaScript.' }), true);
  assert.equal(result.querySelector('.welcome-personalized-copy').textContent, 'Explore JavaScript.');
  assert.equal(result.querySelector('.cohort-progress-card').textContent, before);
  assert.equal(applyWelcome(result, { status: 'personalized', text: '<script>bad</script>' }), false);
  assert.equal(result.querySelector('.welcome-title').textContent, 'Welcome Demo <learner>,');
});

test('a learner ID is not displayed as a name when no source-backed name is available', () => {
  const source = data();
  source.learner.name = source.learnerId;
  const result = block(PREMIUM_BLOCKS[0], hero, source);
  assert.equal(result.querySelector('.welcome-title').textContent, 'Welcome back,');
  assert.equal(result.querySelector('.welcome-learner-name'), null);
  assert.equal(source.learner.name, source.learnerId);
  applyWelcome(result, { status: 'personalized', text: 'Explore JavaScript.' });
  applyWelcome(result, { status: 'fallback' });
  assert.equal(result.querySelector('.welcome-title').textContent, 'Welcome back,');
});

test('hero circular indicators preserve completed, partial, empty and unknown source progress', () => {
  const source = data();
  source.outline.curriculum.sectionKind = 'week';
  const { sections } = source.outline.curriculum;
  sections[0].status = 'COMPLETED';
  sections[0].progressPercent = 100;
  sections[1].status = 'IN_PROGRESS';
  sections[1].progressPercent = 35;
  const result = block(PREMIUM_BLOCKS[0], hero, source);
  const indicators = result.querySelectorAll('.progress-indicator');
  assert.equal(result.querySelector('.progress-stats').textContent, '1/4Weeks completed');
  assert.equal(indicators[0].getAttribute('aria-valuenow'), '100');
  assert.equal(indicators[0].classList.contains('is-complete'), true);
  assert.equal(indicators[1].getAttribute('aria-valuenow'), '35');
  assert.equal(indicators[1].classList.contains('is-partial'), true);
  assert.equal(indicators[2].getAttribute('aria-valuenow'), '0');
  assert.equal(indicators[2].classList.contains('is-partial'), false);
  assert.equal(indicators[3].hasAttribute('aria-valuenow'), false);
  assert.equal(indicators[3].getAttribute('title'), 'Demo section 3: progress unavailable');
  assert.equal(result.querySelector('.progress-indicators').querySelectorAll('.progress-fill').length, 0);
});

test('outline supports nested week/course toggles, show more/less and locked launch actions', () => {
  const result = block(PREMIUM_BLOCKS[1], outline);
  const week = result.querySelector('.outline-week-header');
  const course = result.querySelector('.outline-course-toggle');
  assert.equal(week.getAttribute('aria-expanded'), 'false');
  week.dispatch('click');
  assert.equal(week.getAttribute('aria-expanded'), 'true');
  assert.equal(result.querySelector('.outline-week-body').hidden, false);
  course.dispatch('click');
  assert.equal(result.querySelector('.outline-course-body').hidden, false);
  const launch = result.querySelector('.outline-module-cta');
  assert.equal(launch.hasAttribute('disabled'), true);
  assert.equal(launch.hasAttribute('href'), false);
  const extra = result.querySelector('[data-week-index="3"]');
  assert.equal(extra.hidden, true);
  const more = result.querySelector('[data-course-outline-show-more]');
  more.dispatch('click');
  assert.equal(extra.hidden, false);
  assert.equal(more.textContent, 'Show less');
  more.dispatch('click');
  assert.equal(extra.hidden, true);
});

test('outline does not invent modules when the existing source only supplies lessons', () => {
  const source = data();
  delete source.outline.curriculum.sections[0].lessons[0].modules;
  const result = block(PREMIUM_BLOCKS[1], outline, source);
  assert.equal(result.querySelectorAll('.outline-course').length, 3);
  assert.ok(result.textContent.includes('Explicit source course'));
});

test('discussions stay text-only and resource downloads use only validated URLs', () => {
  const preview = block(PREMIUM_BLOCKS[2], discussion);
  assert.equal(preview.querySelector('.cdbs-subject').textContent, '<img onerror="bad">');
  assert.equal(preview.querySelectorAll('img').length, 0);
  const result = block(PREMIUM_BLOCKS[3], resources);
  assert.equal(result.querySelector('a').getAttribute('href'), '/mocks/premium-hub-guide.txt');
  assert.equal(result.querySelector('a').hasAttribute('download'), true);
  // eslint-disable-next-line no-script-url
  ['javascript:alert(1)', '//evil.example', 'https://user:pass@example.com/file',
    'https://example.com/file?cp_oauth_jwt=secret'].forEach((url) => {
    assert.equal(safeHubUrl(url), null);
    const source = data();
    source.resources.items[0].href = url;
    assert.throws(() => validatePremiumHub(source));
  });
});

test('sandbox never grants access from URL alone; authorized state is required', () => {
  const locked = block(PREMIUM_BLOCKS[4], sandbox);
  assert.equal(locked.querySelector('button').hasAttribute('disabled'), true);
  assert.equal(locked.querySelectorAll('a').length, 0);
  const source = data();
  source.sandbox.canAccess = true;
  assert.throws(() => validatePremiumHub(source));
  source.sandbox.status = 'available';
  const enabled = block(PREMIUM_BLOCKS[4], sandbox, source);
  assert.equal(enabled.querySelector('a').getAttribute('href'), '/must-not-open');
});

test('invalid identity and nonfinite source progress are rejected rather than corrected', () => {
  const source = data();
  source.learner.id = 'ANOTHER_USER';
  assert.throws(() => validatePremiumHub(source));
  source.learner.id = source.learnerId;
  source.cohort.progressPercent = NaN;
  assert.throws(() => validatePremiumHub(source));
});

function guideTestAssets() {
  const decorators = {
    'continue-learning': continueLearning,
    'recommended-learning': recommendedLearning,
    'learning-path': learningPath,
    'recommended-learnings': recommendedLearnings,
    'suggested-cohorts': suggestedCohorts,
  };
  return {
    async decorate(staging) {
      staging.children.forEach((section) => {
        const target = section.children[0];
        decorators[target.className]?.(target);
      });
    },
    dispose(staging) {
      staging.querySelectorAll('.suggested-cohorts').forEach(disposeCohorts);
      staging.querySelectorAll('.recommended-learnings').forEach(disposeCollection);
    },
  };
}

function guideTestSection(event, doc, candidates, order) {
  if (event.block === 'suggested-cohorts') {
    return createCohortFallbackSection(order.map((index) => candidates[index]), doc);
  }
  const section = doc.createElement('div');
  if (event.block === 'continue-learning') {
    const items = Array.from({ length: 5 }, (_, index) => ({
      loId: `course:started-${index}`,
      title: `Started course ${index}`,
      category: 'Technology',
      deliveryFormat: index === 0 ? 'VILT' : 'On-Demand',
      state: 'STARTED',
      progressPercent: 40,
    }));
    section.append(rawBlock('continue-learning', items, doc));
  } else if (event.block === 'recommended-learning') {
    section.append(rawBlock('recommended-learning', [
      {
        kind: 'course', loId: 'course:one', title: 'First recommendation', deliveryFormat: 'VILT',
      },
      {
        kind: 'course', loId: 'course:two', title: 'Second recommendation', deliveryFormat: 'On-Demand',
      },
    ], doc));
  } else if (event.block === 'learning-path') {
    section.append(rawBlock('learning-path', [
      {
        kind: 'course', loId: 'course:path', title: 'Path step', state: 'ENROLLED', progressPercent: 0,
      },
    ], doc));
  } else if (event.block === 'recommended-learnings') {
    const target = doc.createElement('div');
    target.className = 'recommended-learnings';
    const header = doc.createElement('div');
    const headingCell = doc.createElement('div');
    const heading = doc.createElement('h2');
    heading.textContent = 'Recommended Learnings';
    const notice = doc.createElement('p');
    notice.textContent = 'Catalog suggestions based on available profile or browsing signals; not enrollments.';
    headingCell.append(heading, notice);
    header.append(headingCell);
    target.append(header);
    [
      {
        kind: 'course', id: 'course:recommended-0', format: 'VILT', href: '/course/270005',
      },
      {
        kind: 'cohort', id: 'cohort:168940', format: 'Blended', href: '/cohort/168940',
      },
      {
        kind: 'course', id: 'course:recommended-1', format: 'On-Demand', href: '/course/270006',
      },
    ].forEach(({
      kind, id, format, href,
    }, index) => {
      const row = doc.createElement('div');
      const body = doc.createElement('div');
      const title = doc.createElement('h3');
      title.textContent = `Synthetic ${kind} recommendation ${index}`;
      body.append(title);
      const facts = doc.createElement('div');
      [
        ['Kind', kind], ['Learning object ID', id],
        ...(kind === 'cohort' ? [['Cohort status', 'UPCOMING']] : [['Duration (minutes)', '60']]),
        ['Learning format', format],
      ].forEach(([label, value]) => {
        const paragraph = doc.createElement('p');
        const strong = doc.createElement('strong');
        strong.textContent = `${label}:`;
        paragraph.append(strong, ` ${value}`);
        facts.append(paragraph);
      });
      const actions = doc.createElement('div');
      const paragraph = doc.createElement('p');
      const link = doc.createElement('a');
      link.setAttribute('href', href);
      link.textContent = kind === 'cohort' ? 'View cohort' : 'View course';
      paragraph.append(link);
      actions.append(paragraph);
      row.append(body, facts, actions);
      target.append(row);
    });
    section.append(target);
  } else {
    const target = doc.createElement('div');
    target.className = event.block;
    section.append(target);
  }
  return section;
}

async function exerciseGuide({
  learnerId, role, presentation, order = [], candidates, omit = false, invalid = false,
  noMetadata = false, badReferences = false, ending = 'done', composition, adaptivePresentations = {},
  sessionStorage, onRequest = () => {}, welcomeResult = { status: 'fallback', text: null },
}) {
  const doc = createDocument();
  doc.defaultView = {
    location: new URL(`http://localhost:3000/for-you?learner=${learnerId}`),
    matchMedia: () => ({ matches: true }),
    addEventListener() {},
    removeEventListener() {},
    sessionStorage,
  };
  doc.querySelector = (selector) => doc.body.querySelector(selector);
  const status = doc.createElement('p');
  status.setAttribute('data-premium-status', '');
  const main = doc.createElement('main');
  doc.body.append(status, main);
  PREMIUM_BLOCKS.forEach((name) => {
    const target = doc.createElement('div');
    target.className = name;
    target.setAttribute('data-premium-block', '');
    main.append(target);
  });
  const placeholder = doc.createElement('div');
  placeholder.setAttribute('data-suggested-cohorts-placeholder', '');
  main.append(placeholder);
  const source = data();
  source.learnerId = learnerId;
  source.learner.id = learnerId;
  const requests = [];
  let sent;
  const events = [
    {
      type: 'cohort-candidates', version: 1, block: 'suggested-cohorts', items: candidates,
    },
    {
      type: 'section', index: 0, block: 'personalized-hero-carousel', html: '<div></div>',
    },
    ...(composition ?? [omit ? 'learning-stats' : 'suggested-cohorts']).map((name, index) => ({
      type: 'section',
      index: index + 1,
      block: name,
      html: '<div></div>',
      ...(adaptivePresentations[name] ? {
        adaptivePresentation: {
          block: name, version: 1, presentation: adaptivePresentations[name],
        },
      } : {}),
      ...(name === 'suggested-cohorts' && !noMetadata ? {
        cohortPresentation: {
          block: 'suggested-cohorts',
          version: 1,
          presentation: invalid ? 'invalid' : presentation,
          selectedCohortIds: badReferences
            ? [candidates[0].id, '999999'] : order.map((selectedIndex) => candidates[selectedIndex].id),
        },
      } : {}),
    })),
    ...(ending === 'done' ? [{ type: 'done', role, demoOnly: true }] : []),
    ...(ending === 'provider-error' ? [{ type: 'error', code: 'OLLAMA_UNAVAILABLE' }] : []),
  ];
  const result = await loadPremiumHubPreview(main, {
    learnerId,
    apiOrigin: 'http://127.0.0.1:9081',
    fetchImpl: async (url, options) => {
      requests.push(url);
      onRequest(url, options);
      if (url.endsWith('/premium-hub/welcome')) {
        return { ok: true, json: async () => welcomeResult };
      }
      if (url.endsWith('/premium-hub')) {
        return { ok: true, json: async () => source };
      }
      const guideUrl = new URL(url);
      assert.equal(guideUrl.pathname, '/api/generate');
      assert.match(guideUrl.searchParams.get('requestId'), /^[0-9a-f-]{36}$/);
      sent = JSON.parse(options.body);
      return {
        ok: true,
        body: new ReadableStream({
          start(controller) {
            const text = events.map((event) => JSON.stringify(event)).join('\n');
            controller.enqueue(new TextEncoder().encode(`${text}${ending === 'malformed' ? '\n{' : ''}`));
            controller.close();
          },
        }),
      };
    },
    requestStream: (id, options) => requestGuideStream(id, options),
    parseSection: (event, targetDoc) => guideTestSection(event, targetDoc, candidates, order),
    prepareGuideAssets: async () => guideTestAssets(),
    eds: {
      loadCSS: async () => true,
      decorateSections() {},
      decorateBlocks() {},
      async loadSections() {
        [hero, outline, discussion, resources, sandbox].forEach((render, index) => {
          render(main.children[index]);
        });
      },
    },
  });
  await Promise.all([result.welcomeReady, result.cohortsReady]);
  assert.equal(sent.learnerId, learnerId);
  assert.equal(sent.profile.role, role);
  assert.deepEqual(sent.capabilities, ['suggestedCohortsPresentationV1', ...ADAPTIVE_CAPABILITIES]);
  assert.equal(requests.some((url) => url.includes('/api/mock/cohorts/')), false);
  assert.equal(main.querySelectorAll('[data-premium-block]').length, 5);
  if (ending === 'done' && composition) {
    const rendered = placeholder.children.at(-1).children.map((section) => (
      section.children[0].className.split(' ')[0]
    ));
    assert.deepEqual(rendered, composition);
  }
  const cohort = main.querySelector('.suggested-cohorts');
  if (ending !== 'done') {
    assert.equal(cohort, null);
    assert.ok(main.querySelector('[role="alert"]'));
    return main;
  }
  if (omit || badReferences || (noMetadata && !order.length)) {
    assert.equal(cohort, null);
    if (!omit) assert.ok(main.querySelector('[role="alert"]'));
    return main;
  }
  assert.ok(cohort);
  assert.deepEqual(getCohortHandoff(cohort).candidates, candidates);
  if (invalid || noMetadata) {
    assert.equal(getCohortHandoff(cohort).presentation?.presentation ?? null, null);
    assert.equal(cohort.querySelectorAll('.suggested-cohorts-card').length, order.length);
    assert.deepEqual(
      cohort.querySelectorAll('.suggested-cohorts-card-link').map((link) => link.getAttribute('href')),
      order.map((index) => `/cohort/${candidates[index].id}`),
    );
    assert.equal(cohort.classList.contains('suggested-cohorts-adaptive'), false);
    assert.deepEqual(
      getCohortHandoff(cohort).selectedCohortIds,
      order.map((index) => candidates[index].id),
    );
    assert.equal(main.querySelector('[role="alert"]'), null);
    return main;
  }
  assert.equal(cohort.classList.contains(`suggested-cohorts-layout-${presentation}`), true);
  assert.deepEqual(
    cohort.querySelectorAll('.suggested-cohorts-card-link').map((link) => link.getAttribute('href')),
    order.map((index) => `/cohort/${candidates[index].id}`),
  );
  assert.deepEqual(
    getCohortHandoff(cohort).presentation.selectedCohortIds,
    order.map((index) => candidates[index].id),
  );
  return main;
}

test('premium session reuses its token and valid welcome while keeping learners separate', async () => {
  const entries = new Map();
  const storage = {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
  };
  const requests = [];
  const options = {
    candidates: [],
    omit: true,
    sessionStorage: storage,
    onRequest: (url, init) => requests.push({ url, init }),
    welcomeResult: { status: 'personalized', text: 'Keep exploring your learning.' },
  };
  const first = await exerciseGuide({ ...options, learnerId: 'DEMO_USER_012', role: 'developer' });
  const second = await exerciseGuide({ ...options, learnerId: 'DEMO_USER_012', role: 'developer' });
  await exerciseGuide({ ...options, learnerId: 'DEMO_USER_011', role: 'business-user' });
  const guideRequests = requests.filter(({ url }) => url.includes('/api/generate'));
  const tokens = guideRequests.map(({ init }) => JSON.parse(init.body).previewSession);
  assert.match(tokens[0], /^[0-9a-f-]{36}$/);
  assert.deepEqual(tokens, [tokens[0], tokens[0], tokens[0]]);
  assert.equal(requests.filter(({ url }) => url.includes('DEMO_USER_012/premium-hub/welcome')).length, 1);
  assert.equal(requests.filter(({ url }) => url.includes('DEMO_USER_011/premium-hub/welcome')).length, 1);
  assert.equal(first.querySelector('.welcome-personalized-copy').textContent, 'Keep exploring your learning.');
  assert.equal(second.querySelector('.welcome-personalized-copy').textContent, 'Keep exploring your learning.');
});

test('invalid saved welcome is rejected and unavailable session storage is reported', async () => {
  const entries = new Map([
    ['exl-academy:premium-welcome:v1:DEMO_USER_012', '<script>invalid</script>'],
  ]);
  const storage = {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
  };
  const requests = [];
  const common = {
    learnerId: 'DEMO_USER_012', role: 'developer', candidates: [], omit: true,
  };
  const main = await exerciseGuide({
    ...common,
    sessionStorage: storage,
    onRequest: (url) => requests.push(url),
    welcomeResult: { status: 'personalized', text: 'Continue your learning.' },
  });
  assert.equal(requests.filter((url) => url.endsWith('/welcome')).length, 1);
  assert.equal(main.querySelector('.welcome-personalized-copy').textContent, 'Continue your learning.');
  const noStorage = await exerciseGuide({
    ...common,
    sessionStorage: { getItem() { throw new Error('Storage blocked'); } },
  });
  assert.match(noStorage.querySelector('[role="status"]').textContent, /may change on refresh/);
});

test('premium role routes use the guide handoff, preserve selected ordering and respect omission', async () => {
  const personas = [
    ['DEMO_USER_011', 'business-user', 'featured-stack', [3, 1, 0, 2]],
    ['DEMO_USER_012', 'developer', 'compact-grid', [2, 0, 3, 1]],
    ['DEMO_USER_013', 'administrator', 'wide-pair', [3, 0]],
    ['DEMO_USER_014', 'business-leader', 'spotlight', [1]],
  ];
  const candidates = Array.from({ length: 8 }, (_, index) => ({
    id: String(168937 + index),
    title: `Synthetic cohort ${index}`,
    description: 'Synthetic cohort description.',
    category: 'Technology',
    duration: '6 weeks',
    status: 'UPCOMING',
  }));
  await personas.reduce(async (previous, [learnerId, role, presentation, order]) => {
    await previous;
    await exerciseGuide({
      learnerId, role, presentation, order, candidates,
    });
  }, Promise.resolve());
  await exerciseGuide({
    learnerId: 'DEMO_USER_013', role: 'administrator', candidates, omit: true,
  });
  await exerciseGuide({
    learnerId: 'DEMO_USER_013', role: 'administrator', candidates: [], omit: true,
  });
  await exerciseGuide({
    learnerId: 'DEMO_USER_013', role: 'administrator', candidates, order: [1, 0], invalid: true,
  });
  await exerciseGuide({
    learnerId: 'DEMO_USER_013', role: 'administrator', candidates, order: [1, 0], noMetadata: true,
  });
  await exerciseGuide({
    learnerId: 'DEMO_USER_013',
    role: 'administrator',
    candidates,
    order: [1, 0],
    badReferences: true,
    presentation: 'wide-pair',
  });
  await exerciseGuide({
    learnerId: 'DEMO_USER_013', role: 'administrator', candidates, noMetadata: true,
  });
});

test('premium guide failures do not render a partial cohort selection', async () => {
  const candidates = ['168937', '168938'].map((id) => ({
    id,
    title: `Cohort ${id}`,
    description: 'Synthetic.',
    category: 'Technology',
    duration: '6 weeks',
    status: 'UPCOMING',
  }));
  await Promise.all(['interrupted', 'provider-error', 'malformed'].map((ending) => exerciseGuide({
    learnerId: 'DEMO_USER_013',
    role: 'administrator',
    candidates,
    order: [1, 0],
    presentation: 'wide-pair',
    ending,
  })));
});

test('premium stages adaptive sections until completion and decorates each with its own presentation', async () => {
  const options = {
    learnerId: 'DEMO_USER_012',
    role: 'developer',
    candidates: [],
    omit: true,
    composition: ['learning-path', 'continue-learning', 'recommended-learning'],
    adaptivePresentations: {
      'learning-path': 'compact-stepper',
      'continue-learning': 'resume-list',
      'recommended-learning': 'format-shelves',
    },
  };
  const main = await exerciseGuide(options);
  assert.equal(main.querySelector('.learning-path').dataset.learningPathPresentation, 'compact-stepper');
  assert.equal(main.querySelector('.continue-learning').dataset.continueLearningPresentation, 'resume-list');
  assert.equal(main.querySelector('.recommended-learning').dataset.recommendedLearningPresentation, 'format-shelves');
  const interrupted = await exerciseGuide({ ...options, ending: 'interrupted' });
  assert.equal(interrupted.querySelector('.learning-path'), null);
  assert.equal(interrupted.querySelector('.continue-learning'), null);
});

test('premium integration applies each supported adaptive presentation and safe fallbacks', async () => {
  const cases = [
    ['continue-learning', 'progress-grid', 'progress-grid', 'continueLearningPresentation', 5],
    ['continue-learning', 'resume-list', 'resume-list', 'continueLearningPresentation', 5],
    ['continue-learning', 'featured-progress', 'featured-progress', 'continueLearningPresentation', 5],
    ['continue-learning', 'compact-list', 'progress-grid', 'continueLearningPresentation', 5],
    ['recommended-learning', 'discovery-grid', 'discovery-grid', 'recommendedLearningPresentation', 2],
    ['recommended-learning', 'featured-discovery', 'featured-discovery', 'recommendedLearningPresentation', 2],
    ['recommended-learning', 'format-shelves', 'format-shelves', 'recommendedLearningPresentation', 2],
    ['recommended-learning', 'compact-list', 'compact-list', 'recommendedLearningPresentation', 2],
    ['recommended-learning', 'unknown', 'discovery-grid', 'recommendedLearningPresentation', 2],
    ['learning-path', 'guided-timeline', 'guided-timeline', 'learningPathPresentation', 1],
    ['learning-path', 'compact-stepper', 'compact-stepper', 'learningPathPresentation', 1],
    ['learning-path', 'milestone-roadmap', 'guided-timeline', 'learningPathPresentation', 1],
  ];
  await Promise.all(cases.map(async ([name, chosen, expected, dataset, count]) => {
    const main = await exerciseGuide({
      learnerId: 'DEMO_USER_012',
      role: 'developer',
      candidates: [],
      omit: true,
      composition: [name],
      adaptivePresentations: { [name]: chosen },
    });
    const rendered = main.querySelector(`.${name}`);
    assert.equal(rendered.dataset[dataset], expected);
    assert.equal(rendered.querySelectorAll('[data-learning-item]').length, count);
    if (name === 'recommended-learning') assert.equal(rendered.querySelectorAll('progress').length, 0);
  }));
});

test('premium renders complete guide sections in selected order with existing decorators', async () => {
  const candidates = ['168937', '168938'].map((id) => ({
    id,
    title: `Cohort ${id}`,
    description: 'Synthetic.',
    category: 'Technology',
    duration: '6 weeks',
    status: 'UPCOMING',
  }));
  const combinations = [
    ['continue-learning'],
    ['recommended-learnings'],
    ['recommended-learnings', 'continue-learning'],
    ['continue-learning', 'suggested-cohorts', 'recommended-learnings'],
  ];
  await Promise.all(combinations.map(async (composition) => {
    const hasCohorts = composition.includes('suggested-cohorts');
    const main = await exerciseGuide({
      learnerId: 'DEMO_USER_013',
      role: 'administrator',
      candidates,
      composition,
      omit: !hasCohorts,
      order: [1, 0],
      noMetadata: true,
    });
    const continued = main.querySelector('.continue-learning');
    assert.equal(Boolean(continued), composition.includes('continue-learning'));
    if (continued) {
      assert.equal(continued.dataset.learningState, 'ready');
      assert.equal(continued.querySelector('.learning-grid').children.length, 5);
      assert.ok(continued.textContent.includes('VILT'));
      assert.ok(continued.textContent.includes('40%'));
    }
    const recommendations = main.querySelector('.recommended-learnings');
    assert.equal(Boolean(recommendations), composition.includes('recommended-learnings'));
    if (recommendations) {
      assert.equal(recommendations.dataset.collectionReady, 'true');
      assert.ok(recommendations.textContent.includes('Course recommendation'));
      assert.ok(recommendations.textContent.includes('VILT'));
      assert.ok(recommendations.textContent.includes('On-Demand'));
      assert.equal(recommendations.querySelector('a').getAttribute('href'), '/course/270005');
      assert.deepEqual(
        recommendations.querySelectorAll('a').map((link) => link.getAttribute('href')),
        ['/course/270005', '/cohort/168940', '/course/270006'],
      );
    }
  }));
});

test('premium learner switches isolate selection and ignore a late prior response', async () => {
  const doc = createDocument();
  doc.defaultView = {
    location: new URL('http://localhost:3000/for-you?learner=DEMO_USER_013'),
    matchMedia: () => ({ matches: true }),
    addEventListener() {},
    removeEventListener() {},
  };
  doc.querySelector = (selector) => doc.body.querySelector(selector);
  const main = doc.createElement('main');
  doc.body.append(main);
  PREMIUM_BLOCKS.forEach((name) => {
    const target = doc.createElement('div');
    target.className = name;
    target.setAttribute('data-premium-block', '');
    main.append(target);
  });
  const placeholder = doc.createElement('div');
  placeholder.setAttribute('data-suggested-cohorts-placeholder', '');
  main.append(placeholder);
  const candidates = ['168937', '168938'].map((id) => ({
    id,
    title: `Cohort ${id}`,
    description: 'Synthetic.',
    category: 'Technology',
    duration: '6 weeks',
    status: 'UPCOMING',
  }));
  let release;
  const signals = new Map();
  const pending = new Promise((resolve) => { release = resolve; });
  const options = {
    apiOrigin: 'http://127.0.0.1:9081',
    fetchImpl: async (url) => {
      if (url.endsWith('/welcome')) return { ok: true, json: async () => ({ status: 'fallback' }) };
      const source = data();
      [source.learnerId] = url.match(/DEMO_USER_01[1-4]/);
      source.learner.id = source.learnerId;
      return { ok: true, json: async () => source };
    },
    requestStream: async (id, { signal, onSection, onCohortCandidates }) => {
      signals.set(id, signal);
      if (id === 'DEMO_USER_013') await pending;
      onCohortCandidates(candidates);
      const chosen = id === 'DEMO_USER_013' ? candidates[0] : candidates[1];
      const selectedCohortIds = id === 'DEMO_USER_011'
        ? [candidates[1].id, candidates[0].id] : [chosen.id];
      await onSection({
        block: 'suggested-cohorts',
        cohortPresentation: {
          block: 'suggested-cohorts',
          version: 1,
          presentation: id === 'DEMO_USER_011' ? 'wide-pair' : 'spotlight',
          selectedCohortIds,
        },
      });
      if (id === 'DEMO_USER_013') assert.equal(signal.aborted, true);
    },
    parseSection: (event, targetDoc) => createCohortFallbackSection(
      event.cohortPresentation.selectedCohortIds
        .map((id) => candidates.find((item) => item.id === id)),
      targetDoc,
    ),
    prepareGuideAssets: async () => guideTestAssets(),
    eds: {
      loadCSS: async () => true,
      decorateSections() {},
      decorateBlocks() {},
      async loadSections() {
        [hero, outline, discussion, resources, sandbox].forEach((render, index) => {
          render(main.children[index]);
        });
      },
    },
  };
  const first = await loadPremiumHubPreview(main, { ...options, learnerId: 'DEMO_USER_013' });
  const second = await loadPremiumHubPreview(main, { ...options, learnerId: 'DEMO_USER_012' });
  await second.cohortsReady;
  assert.equal(signals.get('DEMO_USER_013').aborted, true);
  assert.equal(signals.get('DEMO_USER_012').aborted, false);
  assert.notEqual(signals.get('DEMO_USER_013'), signals.get('DEMO_USER_012'));
  release();
  await first.cohortsReady;
  assert.equal(main.querySelector('.suggested-cohorts-card-link').getAttribute('href'), '/cohort/168938');
  assert.deepEqual(getCohortHandoff(main.querySelector('.suggested-cohorts')).presentation.selectedCohortIds, ['168938']);
  await ['DEMO_USER_011', 'DEMO_USER_014'].reduce(async (previous, learnerId) => {
    await previous;
    const result = await loadPremiumHubPreview(main, { ...options, learnerId });
    await result.cohortsReady;
    const handoff = getCohortHandoff(main.querySelector('.suggested-cohorts'));
    assert.deepEqual(handoff.selectedCohortIds, learnerId === 'DEMO_USER_011'
      ? ['168938', '168937'] : ['168938']);
    assert.equal(handoff.presentation.presentation, learnerId === 'DEMO_USER_011'
      ? 'wide-pair' : 'spotlight');
  }, Promise.resolve());
});

test('query-only learner selection renders without controls or a demo notice and survives AI failure', async () => {
  await Promise.all([
    ['DEMO_USER_001', ''],
    ['DEMO_USER_011', '?learner=DEMO_USER_011'],
    ['DEMO_USER_012', '?learner=DEMO_USER_012'],
  ].map(async ([learnerId, search]) => {
    const doc = createDocument();
    doc.defaultView = { location: new URL(`http://localhost:3000/for-you${search}`) };
    doc.querySelector = (selector) => doc.body.querySelector(selector);
    const status = doc.createElement('p');
    status.setAttribute('data-premium-status', '');
    const main = doc.createElement('main');
    doc.body.append(status, main);
    PREMIUM_BLOCKS.forEach((name) => {
      const target = doc.createElement('div');
      target.className = name;
      target.setAttribute('data-premium-block', '');
      main.append(target);
    });
    const source = data();
    source.learnerId = learnerId;
    source.learner.id = learnerId;
    const requests = [];
    let releaseWelcome;
    const pending = new Promise((resolve) => { releaseWelcome = resolve; });
    const result = await initPremiumHubPreview(main, {
      apiOrigin: 'http://127.0.0.1:9081',
      fetchImpl: async (url) => {
        requests.push(url);
        if (url.endsWith('/welcome')) return pending;
        return { ok: true, json: async () => source };
      },
      eds: {
        decorateSections() {},
        decorateBlocks() {},
        async loadSections() {
          [hero, outline, discussion, resources, sandbox].forEach((render, index) => {
            render(main.children[index]);
          });
        },
      },
    });
    assert.deepEqual(requests, [
      `http://127.0.0.1:9081/api/mock/learners/${learnerId}/premium-hub`,
      `http://127.0.0.1:9081/api/mock/learners/${learnerId}/premium-hub/welcome`,
    ]);
    assert.equal(doc.querySelector('[data-premium-learner]'), null);
    assert.equal(status.textContent, '');
    assert.equal(main.dataset.premiumState, 'ready');
    assert.equal(main.querySelector('.welcome-title').textContent, 'Welcome Demo <learner>,');
    releaseWelcome({ ok: true, json: async () => ({ status: 'fallback', text: null }) });
    await result.welcomeReady;
    assert.equal(main.querySelector('.welcome-title').textContent, 'Welcome Demo <learner>,');
    assert.ok(status.textContent.includes('Default welcome retained'));
  }));
});
