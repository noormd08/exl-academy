/* eslint-disable max-classes-per-file -- Consolidated suites retain their separate DOM fixtures. */
import { describe as describePocSuite } from 'node:test';
import * as pocModule0 from 'node:assert/strict';
import * as pocModule1 from 'node:fs';
import * as pocModule2 from 'node:test';
import * as pocModule3 from '../scripts/course-outline-contract.js';
import * as pocModule4 from '../scripts/mock-learner-page-api.js';
import * as pocModule5 from '../blocks/cohort-course-outline/cohort-course-outline.js';
import * as pocModule6 from '../scripts/course-outline-preview.js';
import * as pocModule7 from './helpers/learning-dom.js';
import * as pocModule8 from '../scripts/utils/exl-shell.js';
import * as pocModule9 from '../scripts/learning-blocks.js';
import * as pocModule10 from '../scripts/mock-learner-eds.js';
import * as pocModule11 from './fixtures/learning-records.js';
import * as pocModule12 from '../scripts/personalized-hero-contract.js';
import * as pocModule13 from '../blocks/learning-spotlight/learning-spotlight.js';
import * as pocModule14 from '../blocks/learning-stats/learning-stats.js';
import * as pocModule15 from '../blocks/continue-learning/continue-learning.js';
import * as pocModule16 from '../blocks/recommended-learning/recommended-learning.js';
import * as pocModule17 from '../blocks/learning-path/learning-path.js';
import * as pocModule18 from '../blocks/skills-development/skills-development.js';
import * as pocModule19 from '../blocks/explore-categories/explore-categories.js';
import * as pocModule20 from '../blocks/achievements/achievements.js';
import * as pocModule21 from '../scripts/learning-block-utils.js';
import * as pocModule22 from '../scripts/mock-for-you.js';
import * as pocModule23 from '../scripts/mock-learner-page.js';
import * as pocModule24 from '../scripts/mock-my-hub-shell.js';
import * as pocModule25 from '../blocks/personalized-hero-carousel/personalized-hero-carousel.js';
import * as pocModule26 from '../scripts/pl-plan.js';
import * as pocModule27 from '../scripts/pl-layout.js';
import * as pocModule28 from '../scripts/pl-alm.js';
import * as pocModule29 from '../blocks/pl-todays-plan/pl-todays-plan.js';
import * as pocModule30 from '../blocks/pl-my-priorities/pl-my-priorities.js';
import * as pocModule31 from '../blocks/pl-recommended/pl-recommended.js';
import * as pocModule32 from '../blocks/pl-cohort-readiness/pl-cohort-readiness.js';
import * as pocModule33 from '../scripts/page-context.js';
import * as pocModule34 from '../scripts/detail-pages.js';
import * as pocModule35 from '../blocks/cohort-detail/cohort-detail.js';
import * as pocModule36 from '../blocks/course-detail/course-detail.js';
import * as pocModule37 from '../scripts/api-config.js';
import { GuideRetryableError } from '../scripts/guide-stream.js';
import {
  readSuggestedCohorts, COHORT_HEADING, COHORT_NOTICE, COHORT_LABELS, DEFAULT_BLOCKS,
  COLLECTION_HEADINGS, COLLECTION_NOTICES, COLLECTION_LABELS, COLLECTION_BLOCKS,
  RECOMMENDED_LEARNINGS, PERSONALIZED_PATHS, readLearningCollection,
} from '../scripts/default-blocks.js';
import decorateSuggestedCohorts, { dispose as disposeSuggestedCohorts } from '../blocks/suggested-cohorts/suggested-cohorts.js';
import decorateCollection, {
  dispose as disposeCollection, verifyLearningCollection,
} from '../scripts/learning-collections.js';
import { bindAdaptiveHandoff } from '../scripts/adaptive-presentation.js';

describePocSuite('display-copy cleanup', () => {
  const { test } = pocModule2;
  const assert = pocModule0;
  test('removes disclosure terms without corrupting ordinary words or machine identifiers', () => {
    assert.equal(
      pocModule21.cleanDisplayCopy('Demo: Synthetic demo profiles and simulated activities.'),
      'Profiles and activities.',
    );
    assert.equal(
      pocModule21.cleanDisplayCopy('Demonstrates the demo flow with fictional profiles.'),
      'Demonstrates the flow with profiles.',
    );
    assert.equal(pocModule21.cleanDisplayCopy('course:demo-v2-web-js-functions'), 'course:demo-v2-web-js-functions');
    assert.equal(pocModule21.cleanDisplayCopy('DEMO_USER_012'), 'DEMO_USER_012');
  });
});

describePocSuite('suggested-cohorts.test.mjs', () => {
  const { test } = pocModule2;
  const assert = pocModule0;
  const { createDocument } = pocModule7;
  function fixture(items = [{
    id: '168935', title: 'Product design cohort', description: 'Four weeks', category: 'AEM', duration: '4 weeks', status: 'UPCOMING',
  }]) {
    const doc = createDocument();
    doc.defaultView = {
      addEventListener() {},
      removeEventListener() {},
      matchMedia: () => ({ matches: false }),
    };
    const block = doc.createElement('div');
    const node = (tag, value) => {
      const element = doc.createElement(tag);
      element.textContent = value;
      return element;
    };
    const intro = doc.createElement('div');
    const heading = doc.createElement('div');
    heading.append(node('h2', COHORT_HEADING), node('p', COHORT_NOTICE));
    intro.append(heading);
    block.append(intro);
    items.forEach((item) => {
      const row = doc.createElement('div');
      const body = doc.createElement('div');
      body.append(node('h3', item.title), node('p', item.description));
      const facts = doc.createElement('div');
      Object.entries(COHORT_LABELS).forEach(([field, label]) => {
        const paragraph = doc.createElement('p');
        paragraph.append(node('strong', `${label}:`), ` ${item[field]}`);
        facts.append(paragraph);
      });
      const action = doc.createElement('div');
      const link = node('a', 'View cohort');
      link.setAttribute('href', `/cohort/${item.id}`);
      const paragraph = doc.createElement('p');
      paragraph.append(link);
      action.append(paragraph);
      row.append(body, facts, action);
      block.append(row);
    });
    return { block, doc };
  }

  test('reads named facts as strings and preserves exact source-only detail links', () => {
    const { block } = fixture();
    assert.deepEqual(readSuggestedCohorts(block).items.map((item) => [item.id, item.status]), [['168935', 'UPCOMING']]);
    decorateSuggestedCohorts(block);
    assert.equal(block.querySelectorAll('li').length, 1);
    assert.equal(block.querySelector('a').getAttribute('href'), '/cohort/168935');
    assert.equal(block.querySelectorAll('img,progress,input').length, 0);
    assert.equal(block.querySelector('.suggested-cohorts-media').getAttribute('aria-hidden'), 'true');
    assert.equal(
      block.querySelector('a').getAttribute('aria-describedby'),
      block.querySelector('.suggested-cohorts-description').id,
    );
    assert.equal(block.querySelector('.suggested-cohorts-description').textContent, 'Four weeks');
    assert.equal(block.querySelector('.suggested-cohorts-status').textContent, 'Upcoming');
    assert.equal(block.querySelector('h3').textContent, 'Product design cohort');
    assert.equal(block.querySelector('h2').textContent, COHORT_HEADING);
    assert.doesNotMatch(block.textContent, /synthetic|demo/i);
  });

  test('accepts the backend cohort notice and rejects a different notice', () => {
    const { block } = fixture();
    const notice = block.children[0].querySelector('p');
    notice.textContent = 'Catalog suggestions, not learner enrollments.';
    assert.doesNotThrow(() => readSuggestedCohorts(block));
    notice.textContent = 'Learner enrollments.';
    assert.throws(() => readSuggestedCohorts(block));
  });

  test('rejects duplicate IDs, tampered destinations, malformed facts and stray text', () => {
    const item = readSuggestedCohorts(fixture().block).items[0];
    assert.throws(() => readSuggestedCohorts(fixture([item, item]).block));
    const badLink = fixture().block;
    badLink.querySelector('a').setAttribute('href', 'https://untrusted.example/cohort/168935');
    assert.throws(() => readSuggestedCohorts(badLink));
    const badStatus = fixture([{ ...item, status: 'ENROLLED' }]).block;
    assert.throws(() => readSuggestedCohorts(badStatus));
    const stray = fixture().block;
    stray.append('unexpected content');
    assert.throws(() => readSuggestedCohorts(stray));
    const badNotice = fixture().block;
    badNotice.children[0].querySelector('p').textContent = 'Personalized enrollments';
    assert.throws(() => readSuggestedCohorts(badNotice));
  });

  test('empty source renders an explicit state without inventing cards or navigation', () => {
    const { block } = fixture([]);
    decorateSuggestedCohorts(block);
    assert.match(block.textContent, /No cohorts are currently available/);
    assert.equal(block.querySelectorAll('li,a').length, 0);
    assert.equal(block.querySelector('.suggested-cohorts-navigation').hidden, true);
    assert.equal(block.querySelector('.suggested-cohorts-filters').hidden, true);
  });

  test('completed source cohorts never appear in cards or category filters, including older responses', () => {
    const item = readSuggestedCohorts(fixture().block).items[0];
    const completed = {
      ...item, id: '168936', category: 'Completed only', status: 'COMPLETED',
    };
    const { block } = fixture([completed, item]);
    decorateSuggestedCohorts(block);
    assert.deepEqual(
      block.querySelectorAll('a').map((link) => link.getAttribute('href')),
      ['/cohort/168935'],
    );
    assert.deepEqual(block.querySelector('.suggested-cohorts-filters').querySelectorAll('button')
      .map((button) => button.textContent), ['All', 'AEM']);
    assert.equal(block.textContent.includes('Completed only'), false);
    const onlyCompleted = fixture([completed]).block;
    decorateSuggestedCohorts(onlyCompleted);
    assert.equal(onlyCompleted.querySelectorAll('li,a').length, 0);
    assert.equal(onlyCompleted.querySelector('.suggested-cohorts-filters').hidden, true);
    assert.match(onlyCompleted.textContent, /No cohorts are currently available/);
  });

  test('category chips filter only matching source cards, reset scrolling and restore source order', () => {
    const item = readSuggestedCohorts(fixture().block).items[0];
    const { block } = fixture([
      item,
      {
        ...item, id: '168936', title: 'Analytics cohort', category: 'Analytics',
      },
      { ...item, id: '168937', title: 'Second AEM cohort' },
    ]);
    decorateSuggestedCohorts(block);
    const filters = block.querySelector('.suggested-cohorts-filters').querySelectorAll('button');
    assert.deepEqual(filters.map((button) => button.textContent), ['All', 'AEM', 'Analytics']);
    const list = block.querySelector('ul');
    list.clientWidth = 300;
    list.scrollLeft = 600;
    Object.defineProperty(list, 'scrollWidth', {
      get: () => list.children.filter((card) => !card.hidden).length * 300,
    });
    let reset;
    list.scrollTo = (options) => { reset = options; list.scrollLeft = options.left; };
    const visibleIds = () => list.children.filter((card) => !card.hidden)
      .map((card) => card.querySelector('a').getAttribute('href'));
    filters[2].dispatch('click');
    assert.deepEqual(visibleIds(), ['/cohort/168936']);
    assert.deepEqual(reset, { left: 0, behavior: 'instant' });
    assert.deepEqual(
      filters.map((button) => button.getAttribute('aria-pressed')),
      ['false', 'false', 'true'],
    );
    const navigation = block.querySelector('.suggested-cohorts-navigation').querySelectorAll('button');
    assert.equal(navigation.every((button) => button.getAttribute('aria-disabled') === 'true'), true);
    filters[1].dispatch('click');
    assert.deepEqual(visibleIds(), ['/cohort/168935', '/cohort/168937']);
    assert.equal(navigation[1].getAttribute('aria-disabled'), 'false');
    filters[0].dispatch('click');
    assert.deepEqual(visibleIds(), ['/cohort/168935', '/cohort/168936', '/cohort/168937']);
    assert.equal(list.children.length, 3);
  });

  test('arrows reflect scroll bounds, respect reduced motion and dispose listeners/observer', () => {
    const { block, doc } = fixture();
    const callbacks = new Map();
    let disconnected = false;
    doc.defaultView = {
      matchMedia: () => ({ matches: true }),
      addEventListener: (name, callback) => callbacks.set(name, callback),
      removeEventListener: (name) => callbacks.delete(name),
      ResizeObserver: class {
        observe(target) { this.target = target; }

        disconnect() { this.target = null; disconnected = true; }
      },
    };
    decorateSuggestedCohorts(block);
    const list = block.querySelector('ul');
    const [previous, next] = block.querySelector('.suggested-cohorts-navigation').querySelectorAll('button');
    list.clientWidth = 300;
    list.scrollWidth = 900;
    list.scrollLeft = 0;
    list.removeEventListener = (name) => list.listeners.delete(name);
    let movement;
    list.scrollBy = (value) => { movement = value; };
    callbacks.get('resize')();
    assert.equal(previous.getAttribute('aria-disabled'), 'true');
    assert.equal(next.getAttribute('aria-disabled'), 'false');
    next.dispatch('click');
    assert.deepEqual(movement, { left: 300, behavior: 'instant' });
    list.scrollLeft = 600;
    list.dispatch('scroll');
    assert.equal(next.getAttribute('aria-disabled'), 'true');
    assert.equal(previous.getAttribute('aria-disabled'), 'false');
    previous.dispatch('click');
    assert.equal(movement.left, -300);
    assert.equal(list.tabIndex, 0);
    disposeSuggestedCohorts(block);
    assert.equal(callbacks.size, 0);
    assert.equal(list.listeners.size, 0);
    assert.equal(disconnected, true);
  });
});

describePocSuite('default learning collection carousels', () => {
  const { test } = pocModule2;
  const assert = pocModule0.default;
  const { createDocument } = pocModule7;
  const course = {
    kind: 'course',
    loId: 'course:demo-v2-content-platforms-aem-authoring',
    title: 'Synthetic catalog course',
    durationMinutes: 45,
    action: { href: '/course/270001', label: 'View course' },
  };
  const program = {
    kind: 'learningProgram',
    loId: 'learningProgram:demo-v2-web',
    title: 'Synthetic enrolled program',
    description: 'Existing catalog description.',
    durationMinutes: 120,
    state: 'ENROLLED',
    progressPercent: 0,
  };

  function fixtureCell(doc, build) {
    const cell = doc.createElement('div');
    build(cell);
    return cell;
  }

  function fixture(name, items) {
    const doc = createDocument();
    const createElement = doc.createElement.bind(doc);
    doc.createElement = (tag) => {
      const element = createElement(tag);
      element.removeEventListener = (event) => element.listeners.delete(event);
      return element;
    };
    doc.defaultView = {
      matchMedia: () => ({ matches: true }),
      addEventListener() {},
      removeEventListener() {},
    };
    const block = doc.createElement('div');
    block.classList.add(name);
    const intro = doc.createElement('div');
    intro.append(fixtureCell(doc, (cell) => {
      const heading = doc.createElement('h2');
      heading.textContent = COLLECTION_HEADINGS[name];
      const notice = doc.createElement('p');
      notice.textContent = COLLECTION_NOTICES[name];
      cell.append(heading, notice);
    }));
    block.append(intro);
    items.forEach((item) => {
      const row = doc.createElement('div');
      row.append(fixtureCell(doc, (cell) => {
        const title = doc.createElement('h3');
        title.textContent = item.title;
        cell.append(title);
        if (item.description !== undefined) {
          const description = doc.createElement('p');
          description.textContent = item.description;
          cell.append(description);
        }
      }));
      row.append(fixtureCell(doc, (cell) => {
        Object.entries(COLLECTION_LABELS).forEach(([key, label]) => {
          if (!Object.hasOwn(item, key)) return;
          const fact = doc.createElement('p');
          const strong = doc.createElement('strong');
          strong.textContent = `${label}:`;
          fact.append(strong, doc.createTextNode(` ${item[key]}`));
          cell.append(fact);
        });
      }));
      row.append(fixtureCell(doc, (cell) => {
        if (!item.action) return;
        const link = doc.createElement('a');
        link.textContent = item.action.label;
        link.setAttribute('href', item.action.href);
        cell.append(link);
      }));
      block.append(row);
    });
    return { block, doc };
  }

  test('recommendations preserve source fields and verified links without enrollment or fake controls', () => {
    const { block } = fixture(RECOMMENDED_LEARNINGS, [course]);
    const [item] = readLearningCollection(block).items;
    assert.deepEqual({
      ...item, action: { href: item.action.href, label: item.action.label },
    }, course);
    assert.equal(item.action.anchor.getAttribute('href'), course.action.href);
    decorateCollection(block);
    assert.equal(verifyLearningCollection(block), true);
    assert.equal(block.querySelector('h2').textContent, 'Recommended Learnings');
    assert.equal(block.querySelector('a').getAttribute('href'), course.action.href);
    assert.equal(block.querySelector('progress'), null);
    assert.equal(block.querySelector('details'), null);
    assert.equal(block.querySelectorAll('button').length, 2);
    assert.equal(block.textContent.includes('45 min'), true);
    assert.equal(block.textContent.includes('not enrollments'), false);
    disposeCollection(block);
  });

  test('mixed recommendations retain cohort details, course formats and selected order', () => {
    const cohort = {
      kind: 'cohort',
      loId: 'cohort:168938',
      title: 'Synthetic cohort',
      description: 'Source-backed cohort description.',
      category: 'Technology',
      duration: '7 weeks',
      deliveryFormat: 'Blended',
      cohortStatus: 'IN_PROGRESS',
      startDate: '2026-11-02',
      endDate: '2026-12-18',
      action: { href: '/cohort/168938', label: 'View cohort' },
    };
    const items = [
      { ...course, deliveryFormat: 'VILT' },
      cohort,
      {
        ...course,
        loId: 'course:demo-v2-another',
        title: 'On-demand course',
        deliveryFormat: 'On-Demand',
        action: { href: '/course/270002', label: 'View course' },
      },
    ];
    const { block } = fixture(RECOMMENDED_LEARNINGS, items);
    const parsed = readLearningCollection(block).items;
    assert.deepEqual(parsed.map((item) => item.loId), items.map((item) => item.loId));
    assert.equal(parsed[1].startDate.raw, cohort.startDate);
    assert.equal(parsed[1].endDate.raw, cohort.endDate);
    decorateCollection(block);
    assert.equal(verifyLearningCollection(block), true);
    assert.deepEqual(block.querySelectorAll('a').map((link) => link.getAttribute('href')), [
      '/course/270001', '/cohort/168938', '/course/270002',
    ]);
    ['Cohort', 'VILT', 'On-Demand', '7 weeks', 'Technology', 'Nov 2, 2026'].forEach((value) => {
      assert.equal(block.textContent.includes(value), true);
    });
    disposeCollection(block);
  });

  test('cohort recommendations accept missing optional facts and reject unsafe or mismatched links', () => {
    const cohort = {
      kind: 'cohort',
      loId: 'cohort:168938',
      title: 'Synthetic cohort',
      cohortStatus: 'UPCOMING',
      action: { href: '/cohort/168938', label: 'View cohort' },
    };
    const { block } = fixture(RECOMMENDED_LEARNINGS, [cohort]);
    assert.doesNotThrow(() => readLearningCollection(block));
    decorateCollection(block);
    assert.equal(block.querySelector('a').getAttribute('href'), '/cohort/168938');
    disposeCollection(block);
    [
      { ...cohort, action: { href: '/cohort/168937', label: 'View cohort' } },
      { ...cohort, action: { href: 'https://example.com/cohort/168938', label: 'View cohort' } },
      { ...cohort, kind: 'other' },
      { ...cohort, action: undefined },
    ].forEach((item) => {
      assert.throws(() => readLearningCollection(fixture(RECOMMENDED_LEARNINGS, [item]).block));
    });
  });

  test('accepts the backend collection notices and rejects a different notice', () => {
    [
      [RECOMMENDED_LEARNINGS, course, 'Catalog suggestions based on available profile or browsing signals; not enrollments.'],
      [PERSONALIZED_PATHS, program, 'Existing program enrollments; not live ALM or separately authored custom learning paths.'],
    ].forEach(([name, item, expected]) => {
      const { block } = fixture(name, [item]);
      const notice = block.children[0].querySelector('p');
      notice.textContent = expected;
      assert.doesNotThrow(() => readLearningCollection(block));
      notice.textContent = 'Learner enrollments.';
      assert.throws(() => readLearningCollection(block));
    });
  });

  test('path cards retain exact active-program progress and source descriptions without invented routes', () => {
    const started = {
      ...program, loId: 'learningProgram:demo-v2-content-platforms', state: 'STARTED', progressPercent: 37.5,
    };
    const { block } = fixture(PERSONALIZED_PATHS, [program, started]);
    assert.deepEqual(readLearningCollection(block).items, [program, started]);
    decorateCollection(block);
    assert.equal(verifyLearningCollection(block), true);
    assert.deepEqual(block.querySelectorAll('progress').map((bar) => bar.getAttribute('value')), ['0', '37.5']);
    assert.equal(block.textContent.includes('Enrolled'), true);
    assert.equal(block.textContent.includes('In progress'), true);
    assert.equal(block.querySelectorAll('details').length, 2);
    assert.equal(block.querySelectorAll('a').length, 0);
    disposeCollection(block);
  });

  test('AI-selected recommendation layouts preserve selected records and verified links', () => {
    const other = {
      ...course, loId: 'course:another', title: 'Another course', action: undefined,
    };
    [
      ['mixed-shelf', [course, other]],
      ['featured-shelf', [course, other]],
      ['role-shelf', [course, other]],
      ['single-recommendation', [course]],
      ['single-recommendation', [course, other], 'mixed-shelf'],
    ].forEach(([presentation, items, fallback]) => {
      const { block } = fixture(RECOMMENDED_LEARNINGS, items);
      bindAdaptiveHandoff(block, RECOMMENDED_LEARNINGS, {
        block: RECOMMENDED_LEARNINGS, version: 1, presentation,
      });
      decorateCollection(block);
      assert.equal(block.dataset.collectionPresentation, fallback || presentation);
      assert.deepEqual(
        block.querySelectorAll('[data-collection-id]').map((card) => card.dataset.collectionId),
        items.map((item) => item.loId),
      );
      assert.deepEqual(block.querySelectorAll('a').map((link) => link.getAttribute('href')), [course.action.href]);
      assert.equal(block.querySelectorAll('progress').length, 0);
      disposeCollection(block);
    });
  });

  test('AI-selected program layouts preserve recorded states and never invent program links', () => {
    const started = {
      ...program, loId: 'learningProgram:started', state: 'STARTED', progressPercent: 37.5,
    };
    const many = [started, ...Array.from({ length: 4 }, (_, index) => ({
      ...program, loId: `learningProgram:enrolled-${index}`,
    }))];
    [
      ['status-grouped', [program, started]],
      ['continue-path-hero', [program, started]],
      ['path-list', many],
      ['single-path', [program]],
      ['title-led-tiles', [program, started]],
      ['single-path', [started], 'status-grouped'],
    ].forEach(([presentation, items, fallback]) => {
      const { block } = fixture(PERSONALIZED_PATHS, items);
      bindAdaptiveHandoff(block, PERSONALIZED_PATHS, {
        block: PERSONALIZED_PATHS, version: 1, presentation,
      });
      decorateCollection(block);
      assert.equal(block.dataset.collectionPresentation, fallback || presentation);
      assert.deepEqual(
        block.querySelectorAll('[data-collection-id]').map((card) => card.dataset.collectionId).sort(),
        items.map((item) => item.loId).sort(),
      );
      assert.deepEqual(
        block.querySelectorAll('progress').map((bar) => bar.getAttribute('value')).sort(),
        items.map((item) => String(item.progressPercent)).sort(),
      );
      assert.equal(block.querySelectorAll('a').length, 0);
      assert.equal(verifyLearningCollection(block), true);
      disposeCollection(block);
    });
  });

  test('inert-template course links resolve against the active page document during staging', () => {
    const { block, doc } = fixture(RECOMMENDED_LEARNINGS, [course]);
    doc.baseURI = 'about:blank';
    const activeDocument = createDocument();
    assert.throws(() => readLearningCollection(block));
    const [item] = readLearningCollection(block, activeDocument).items;
    assert.equal(item.action.href, course.action.href);
    assert.equal(item.action.label, course.action.label);
  });

  test('both default headings remain visible with honest empty states and no generated cards', () => {
    COLLECTION_BLOCKS.forEach((name) => {
      const { block } = fixture(name, []);
      decorateCollection(block);
      assert.equal(verifyLearningCollection(block), true);
      assert.equal(block.querySelector('h2').textContent, COLLECTION_HEADINGS[name]);
      assert.equal(block.querySelector('ul'), null);
      assert.equal(block.querySelector('.learning-collection-navigation'), null);
      assert.equal(block.querySelectorAll('button').length, 0);
      assert.equal(block.querySelector('.learning-collection-empty').textContent.startsWith('No '), true);
      disposeCollection(block);
    });
  });

  test('carousel boundaries, reduced motion and disposal are independent between sections', () => {
    const first = fixture(RECOMMENDED_LEARNINGS, [course]);
    const second = fixture(PERSONALIZED_PATHS, [program]);
    const callbacks = new Map();
    let disconnected = false;
    first.doc.defaultView.addEventListener = (name, callback) => callbacks.set(name, callback);
    first.doc.defaultView.removeEventListener = (name) => callbacks.delete(name);
    first.doc.defaultView.ResizeObserver = class {
      observe(target) { this.target = target; }

      disconnect() { this.target = null; disconnected = true; }
    };
    decorateCollection(first.block);
    decorateCollection(second.block);
    const list = first.block.querySelector('ul');
    const other = second.block.querySelector('ul');
    assert.notEqual(list.id, other.id);
    list.clientWidth = 300;
    list.scrollWidth = 900;
    list.scrollLeft = 0;
    list.removeEventListener = (name) => list.listeners.delete(name);
    let movement;
    list.scrollBy = (value) => { movement = value; };
    const [previous, next] = first.block.querySelectorAll('button');
    callbacks.get('resize')();
    assert.equal(previous.getAttribute('aria-disabled'), 'true');
    assert.equal(next.getAttribute('aria-disabled'), 'false');
    next.dispatch('click');
    assert.deepEqual(movement, { left: 300, behavior: 'instant' });
    list.scrollLeft = 600;
    list.dispatch('scroll');
    assert.equal(next.getAttribute('aria-disabled'), 'true');
    assert.equal(previous.getAttribute('aria-disabled'), 'false');
    previous.dispatch('click');
    assert.deepEqual(movement, { left: -300, behavior: 'instant' });
    assert.notEqual(other.scrollLeft, 600);
    disposeCollection(first.block);
    assert.equal(callbacks.size, 0);
    assert.equal(list.listeners.size, 0);
    assert.equal(disconnected, true);
    assert.equal(verifyLearningCollection(second.block), true);
    disposeCollection(second.block);
  });

  [
    ['duplicate references', RECOMMENDED_LEARNINGS, [course, course]],
    ['recommendation progress', RECOMMENDED_LEARNINGS, [{ ...course, state: 'ENROLLED', progressPercent: 0 }]],
    ['mismatched type prefix', PERSONALIZED_PATHS, [{ ...program, loId: course.loId }]],
    ['completed path', PERSONALIZED_PATHS, [{ ...program, state: 'COMPLETED', progressPercent: 100 }]],
    ['false enrolled progress', PERSONALIZED_PATHS, [{ ...program, progressPercent: 1 }]],
    ['nonfinite progress', PERSONALIZED_PATHS, [{ ...program, state: 'STARTED', progressPercent: Infinity }]],
    ['invented program URL', PERSONALIZED_PATHS, [{ ...program, action: { href: '/program/123456', label: 'View program' } }]],
    ['unsafe course URL', RECOMMENDED_LEARNINGS, [{ ...course, action: { href: 'https://external.test', label: 'View course' } }]],
  ].forEach(([label, name, items]) => {
    test(`rejects ${label} before decorating`, () => {
      const { block } = fixture(name, items);
      assert.throws(() => readLearningCollection(block));
      assert.throws(() => decorateCollection(block));
      assert.equal(block.dataset.collectionReady, undefined);
    });
  });
});

describePocSuite('page-context.test.mjs', () => {
  const { test, mock } = pocModule2;
  const assert = pocModule0.default;
  const {
    createPageContextManager, PAGE_CONTEXT_KEY, recordCurrentPage, startPageContextTracking,
  } = pocModule33;
  const id1 = 'DEMO_USER_001';
  const id2 = 'DEMO_USER_002';
  const paths = ['/course/270001', '/learning-blocks', '/course-outline-preview'];
  const time = Date.now();

  function storage() {
    const data = new Map();
    return {
      data,
      getItem: (key) => data.get(key) || null,
      setItem: (key, value) => data.set(key, value),
      removeItem: (key) => data.delete(key),
    };
  }
  function manager(store) {
    return createPageContextManager({ storage: () => store, now: () => time });
  }
  function visit(mgr, path) {
    mgr.recordPage(path, path === '/learning-blocks' ? 'New learning blocks' : undefined);
  }

  test('tracks only after selection, survives reload and retains five chronological visits', () => {
    const store = storage();
    const first = manager(store);
    visit(first, paths[1]);
    assert.equal(store.data.size, 0);
    first.selectLearner(id1);
    [0, 1, 2, 0, 1, 2].forEach((index) => visit(first, paths[index]));
    const restored = manager(store);
    assert.deepEqual(restored.getHistory(id1).pages.map((page) => page.path), [
      paths[1], paths[2], paths[0], paths[1], paths[2],
    ]);
    assert.equal(JSON.parse(store.data.get(PAGE_CONTEXT_KEY)).schemaVersion, 1);
  });

  test('deduplicates reload callbacks, records revisits and isolates learner partitions', () => {
    const store = storage();
    const first = manager(store);
    first.selectLearner(id1);
    visit(first, paths[0]);
    const saved = store.data.get(PAGE_CONTEXT_KEY);
    visit(first, paths[0]);
    assert.equal(store.data.get(PAGE_CONTEXT_KEY), saved);
    visit(first, paths[1]);
    visit(first, paths[0]);
    first.selectLearner(id2);
    visit(first, paths[2]);
    assert.deepEqual(first.getHistory(id2).pages.map((page) => page.path), [paths[2]]);
    assert.deepEqual(first.getHistory(id1).pages, []);
    const restored = manager(store);
    restored.selectLearner(id1);
    assert.deepEqual(restored.getHistory(id1).pages.map((page) => page.path), [
      paths[0], paths[1], paths[0],
    ]);
    restored.selectLearner(id2);
    assert.deepEqual(restored.getHistory(id2).pages.map((page) => page.path), [paths[2]]);
    restored.clear();
    assert.equal(store.data.has(PAGE_CONTEXT_KEY), false);
    assert.deepEqual(restored.getHistory(id2).pages, []);
  });

  test('excludes Your Learning arrivals and returns while preserving detail visits', () => {
    const current = manager(storage());
    current.selectLearner(id1);
    visit(current, '/for-you');
    assert.deepEqual(current.getHistory(id1).pages, []);
    visit(current, '/course/270001');
    current.enrichPage('/course/270001', 'Demo: AEM Authoring Concepts and Content Structure');
    const before = current.getHistory(id1).pages;
    visit(current, '/for-you');
    visit(current, '/for-you');
    assert.deepEqual(current.getHistory(id1).pages, before);
    visit(current, '/cohort/168935');
    assert.deepEqual(current.getHistory(id1).pages.map((page) => page.path), [
      '/course/270001', '/cohort/168935',
    ]);
  });

  test('migrates existing hub entries from every learner without losing detail metadata', () => {
    const store = storage();
    const original = manager(store);
    original.selectLearner(id1);
    visit(original, '/course/270001');
    original.enrichPage('/course/270001', 'Demo: AEM Authoring Concepts and Content Structure');
    const detail = original.getHistory(id1).pages[0];
    const hub = {
      path: '/for-you',
      pageType: 'my-hub',
      visitedAt: new Date(time).toISOString(),
      source: 'browser-observed',
    };
    const state = JSON.parse(store.getItem(PAGE_CONTEXT_KEY));
    state.currentPath = '/for-you';
    state.histories[id1] = [hub, detail, hub];
    state.histories[id2] = [hub];
    store.setItem(PAGE_CONTEXT_KEY, JSON.stringify(state));
    const restored = manager(store);
    assert.deepEqual(restored.getHistory(id1).pages, [detail]);
    const persisted = JSON.parse(store.getItem(PAGE_CONTEXT_KEY));
    assert.equal(persisted.activeLearnerId, id1);
    assert.equal(persisted.currentPath, null);
    assert.deepEqual(persisted.histories, { [id1]: [detail], [id2]: [] });
    restored.selectLearner(id2);
    assert.deepEqual(restored.getHistory(id2).pages, []);
  });

  test('handles invalid and unavailable storage without attributing old history', () => {
    const warning = mock.method(console, 'warn', () => {});
    try {
      ['{', '{"schemaVersion":2,"activeLearnerId":null,"histories":{}}'].forEach((raw) => {
        const store = storage();
        store.data.set(PAGE_CONTEXT_KEY, raw);
        const current = manager(store);
        assert.deepEqual(current.getHistory(id1).pages, []);
      });
      const current = createPageContextManager({ storage: () => { throw new Error('denied'); }, now: () => time });
      current.selectLearner(id1);
      visit(current, paths[1]);
      assert.equal(current.getHistory(id1).pages.length, 1);
      assert.ok(warning.mock.calls.length > 0);
    } finally {
      warning.mock.restore();
    }
  });

  test('recognizes only implemented local pages and activates scope from the My Hub URL', () => {
    const store = storage();
    const current = manager(store);
    const doc = { querySelector: () => ({ textContent: 'New learning blocks' }) };
    const view = { location: new URL('http://localhost:3000/learning-blocks?token=private#fragment') };
    recordCurrentPage(view, doc, current);
    view.location = new URL(`http://localhost:3000/for-you?mockLearnerPage=1&learner=${id1}`);
    recordCurrentPage(view, doc, current);
    view.location = new URL('http://localhost:3000/learning-blocks?token=private#fragment');
    recordCurrentPage(view, doc, current);
    view.location = new URL('http://localhost:3000/en/premium/cohort/168935');
    recordCurrentPage(view, doc, current);
    view.location = new URL('https://outside.example/learning-blocks');
    recordCurrentPage(view, doc, current);
    assert.deepEqual(current.getHistory(id1).pages.map((page) => page.path), [paths[1]]);
    assert.equal(current.getHistory(id1).pages[0].title, 'New learning blocks');
    assert.doesNotMatch(JSON.stringify(current.getHistory(id1)), /private|168935/);
  });

  test('pageshow and Back/Forward update the current visit without duplicating callbacks', () => {
    const current = manager(storage());
    const handlers = {};
    const view = {
      location: new URL(`http://localhost:3000/for-you?mockLearnerPage=1&learner=${id1}`),
      addEventListener: (name, callback) => { handlers[name] = callback; },
    };
    const doc = { querySelector: () => ({ textContent: 'New learning blocks' }) };
    startPageContextTracking(view, doc, current);
    handlers.pageshow();
    view.location = new URL('http://localhost:3000/learning-blocks');
    handlers.popstate();
    handlers.pageshow();
    view.location = new URL('http://localhost:3000/for-you');
    handlers.popstate();
    assert.deepEqual(current.getHistory(id1).pages.map((page) => page.path), [
      paths[1],
    ]);
  });

  test('a restored page refreshes its stale in-memory scope and preserves another learner history', () => {
    const store = storage();
    const oldPage = manager(store);
    const handlers = {};
    const view = {
      location: new URL(`http://localhost:3000/for-you?mockLearnerPage=1&learner=${id1}`),
      addEventListener: (name, callback) => { handlers[name] = callback; },
    };
    const doc = { querySelector: () => null };
    startPageContextTracking(view, doc, oldPage);
    const newerPage = manager(store);
    newerPage.selectLearner(id2);
    visit(newerPage, paths[1]);
    view.location = new URL('http://localhost:3000/course-outline-preview');
    handlers.pageshow();
    assert.deepEqual(oldPage.getHistory(id1).pages, []);
    assert.deepEqual(oldPage.getHistory(id2).pages.map((page) => page.path), [paths[1], paths[2]]);
    oldPage.selectLearner(id1);
    assert.deepEqual(oldPage.getHistory(id1).pages, []);
  });

  test('a failed storage write discards stale persisted scope and retains only in-memory state', () => {
    const warning = mock.method(console, 'warn', () => {});
    try {
      const store = storage();
      const initial = manager(store);
      initial.selectLearner(id1);
      visit(initial, paths[0]);
      const current = manager(store);
      current.getHistory(id1);
      store.setItem = () => { throw new Error('quota'); };
      current.selectLearner(id2);
      visit(current, paths[1]);
      current.refresh();
      assert.deepEqual(current.getHistory(id2).pages.map((page) => page.path), [paths[1]]);
      assert.equal(store.data.has(PAGE_CONTEXT_KEY), false);
      assert.deepEqual(manager(store).getHistory(id1).pages, []);
    } finally {
      warning.mock.restore();
    }
  });

  test('does not store unexpected visible title text or unknown routes', () => {
    const current = manager(storage());
    current.selectLearner(id1);
    current.recordPage('/learning-blocks', 'private@example.test <script>');
    current.recordPage('/en/premium/course/123', 'Unverified course');
    assert.deepEqual(
      current.getHistory(id1).pages.map(({ pageType, title }) => ({ pageType, title })),
      [{ pageType: 'learning-blocks-preview', title: undefined }],
    );
    current.recordPage('/learning-blocks', 'New learning blocks');
    assert.equal(current.getHistory(id1).pages.length, 2);
  });

  test('the My Hub request sends only the active learner history', async () => {
    const original = globalThis.sessionStorage;
    globalThis.sessionStorage = storage();
    const { pageContext } = pocModule33;
    try {
      pageContext.clear();
      pageContext.selectLearner(id1);
      visit(pageContext, paths[1]);
      let payload;
      await pocModule4.requestMockLearnerPage(id1, {
        fetchImpl: async (url, options) => {
          payload = JSON.parse(options.body);
          return {
            ok: true,
            json: async () => ({
              schemaVersion: 4,
              demoOnly: true,
              source: 'synthetic-demo',
              defaultPlan: { schemaVersion: 1, blocks: [...DEFAULT_BLOCKS] },
              optionalPlan: { schemaVersion: 1, blocks: [] },
              layoutPlan: { schemaVersion: 1, blocks: [...DEFAULT_BLOCKS] },
              sections: [{
                planIndex: 0,
                block: 'personalized-hero-carousel',
                html: 'controlled',
              }, ...DEFAULT_BLOCKS.slice(1).map((block, index) => ({
                planIndex: index + 1, block, html: 'controlled defaults',
              }))],
              omittedSections: [],
            }),
          };
        },
      });
      assert.deepEqual(payload.pageContextHistory.pages.map((page) => page.path), [paths[1]]);
      pageContext.selectLearner(id2);
      assert.deepEqual(pageContext.getHistory(id1).pages, []);
    } finally {
      pageContext.clear();
      if (original === undefined) delete globalThis.sessionStorage;
      else globalThis.sessionStorage = original;
    }
  });
});

describePocSuite('course-outline.test.mjs', () => {
  const assert = pocModule0.default;
  const { readFileSync } = pocModule1;
  const { afterEach } = pocModule2;
  const { mock } = pocModule2;
  const { test } = pocModule2;
  const { COURSE_OUTLINE } = pocModule3;
  const { readCourseOutline } = pocModule3;
  const { parseCourseOutlineEdsSection } = pocModule4;
  const { parseMockEdsSection } = pocModule4;
  const { PAGE_BLOCKS } = pocModule4;
  const { validateMockLearnerPage } = pocModule4;
  const decorate = pocModule5.default;
  const { verifyCourseOutline } = pocModule5;
  const initializePreview = pocModule6.default;
  const { createDocument } = pocModule7;
  const { snapshot } = pocModule7;
  /* eslint-env node */
  /* global globalThis */

  const preview = readFileSync(new URL('../drafts/course-outline-preview.html', import.meta.url), 'utf8');
  const examples = [...preview.matchAll(/<template data-outline-example="([^"]+)">([\s\S]*?)<\/template>/g)]
    .map(([, name, html]) => ({ name, html }));
  afterEach(() => mock.restoreAll());

  const decode = (text) => text.replace(/&(amp|lt|gt|quot|#39);/g, (match, key) => ({
    amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'",
  }[key]));

  // Extend the existing dependency-free DOM with inert-template construction, not browser layout.
  function environment() {
    const doc = createDocument();
    doc.baseURI = 'http://localhost:3000/course-outline-preview?rum=off';
    const create = doc.createElement;
    function parse(html) {
      const root = create('div');
      const stack = [root];
      (html.match(/<[^>]+>|[^<]+/g) || []).forEach((token) => {
        if (token.startsWith('</')) {
          assert.equal(stack.pop().tagName.toLowerCase(), token.slice(2, -1));
        } else if (token.startsWith('<')) {
          const name = token.match(/^<([\w-]+)/)[1];
          const node = doc.createElement(name);
          const attributeText = token.slice(name.length + 1, -1);
          [...attributeText.matchAll(/([\w-]+)="([^"]*)"/g)].forEach(([, key, value]) => {
            node.setAttribute(key, decode(value));
          });
          stack[stack.length - 1].append(node);
          if (!['img', 'br', 'input'].includes(name)) stack.push(node);
        } else stack[stack.length - 1].append(doc.createTextNode(decode(token)));
      });
      assert.equal(stack.length, 1);
      Object.defineProperty(root, 'firstChild', { get: () => root.childNodes[0] });
      return root;
    }
    doc.createElement = (name) => {
      const node = create(name);
      node.contains = (target) => node === target || node.querySelectorAll('*').includes(target);
      node.focus = () => { doc.activeElement = node; };
      if (name === 'template') {
        let source = '';
        Object.defineProperty(node, 'innerHTML', {
          get: () => source,
          set: (html) => { source = html; node.content = parse(html); },
        });
      }
      return node;
    };
    return { doc, parse };
  }

  async function raw(index = 0, html = examples[index].html) {
    const { doc } = environment();
    const section = await parseCourseOutlineEdsSection(html, doc);
    doc.body.append(section);
    return section.children[0];
  }

  function fact(block, row, label) {
    return block.children[row].children[1].children.find((p) => p.children[0].textContent === `${label}:`);
  }

  function setFact(block, row, label, value) {
    const p = fact(block, row, label);
    p.replaceChildren(p.children[0], ...(value === null ? [] : [p.ownerDocument.createTextNode(` ${value}`)]));
  }

  function activate(button) {
    button.focus();
    button.dispatch('click');
  }

  test('all static preview specimens are accepted without touching live page inventory', async () => {
    assert.equal(examples.length, 4);
    const expected = ['ready', 'empty', 'unavailable', 'ready'];
    for (let index = 0; index < examples.length; index += 1) {
      // eslint-disable-next-line no-await-in-loop
      const block = await raw(index);
      assert.equal(readCourseOutline(block).status, expected[index]);
    }
    assert.equal(PAGE_BLOCKS.length, 15);
    assert.equal(PAGE_BLOCKS.includes(COURSE_OUTLINE), false);
    const liveSection = { block: COURSE_OUTLINE, html: examples[0].html };
    assert.throws(() => parseMockEdsSection(liveSection, environment().doc));
    assert.throws(() => validateMockLearnerPage({
      schemaVersion: 4,
      demoOnly: true,
      source: 'synthetic-demo',
      defaultPlan: { schemaVersion: 1, blocks: [...DEFAULT_BLOCKS] },
      optionalPlan: { schemaVersion: 1, blocks: [COURSE_OUTLINE] },
      layoutPlan: { schemaVersion: 1, blocks: [...DEFAULT_BLOCKS, COURSE_OUTLINE] },
      sections: [],
      omittedSections: [],
    }));
  });

  test('exact source titles, bindings, numeric/null evidence and ordering survive reconstruction', async () => {
    const block = await raw();
    const data = readCourseOutline(block);
    assert.equal(data.context.title, 'Demo Program: JavaScript and React Interface Engineering');
    assert.equal(data.curriculum.title, 'Demo web interface practice curriculum');
    assert.equal(data.binding.enrollmentId, 'DEMO_USER_001/learningProgram:demo-v2-web');
    assert.equal(data.context.progressPercent, 57.5);
    assert.deepEqual(data.curriculum.sections.map((record) => record.order), [1, 2, 3, 4]);
    const sectionProgress = data.curriculum.sections.map((record) => record.progressPercent);
    const itemProgress = data.curriculum.sections[1].lessons
      .map((record) => record.progressPercent);
    assert.deepEqual(sectionProgress, [100, 35, 0, null]);
    assert.deepEqual(itemProgress, [20, 70]);
    assert.equal(data.curriculum.sections[0].lessons[1].progressPercent, null);
    assert.equal(data.curriculum.sections[0].lessons[1].progressEvidence.unknownReason, 'source_null');
    assert.equal(data.context.action, null);
  });

  [
    ['missing cell', (block) => block.children[1].children[3].remove()],
    ['extra cell', (block) => block.children[1].append(block.ownerDocument.createElement('div'))],
    ['wrong cell tag', (block) => { block.children[1].children[3].tagName = 'P'; }],
    ['H1 header', (block) => { block.querySelector('h2').tagName = 'H1'; }],
    ['wrong section heading', (block) => { block.querySelector('h3').tagName = 'H4'; }],
    ['wrong item heading', (block) => { block.querySelector('h4').tagName = 'H3'; }],
    ['unknown fact', (block) => { fact(block, 0, 'Curriculum title').children[0].textContent = 'Cohort title:'; }],
    ['missing null', (block) => fact(block, 3, 'Progress (%)').remove()],
    ['duplicate fact', (block) => {
      const p = block.ownerDocument.createElement('p');
      const label = block.ownerDocument.createElement('strong');
      label.textContent = 'State:';
      p.append(label, block.ownerDocument.createTextNode(' COMPLETED'));
      block.children[1].children[1].append(p);
    }],
    ['wrong parent', (block) => setFact(block, 2, 'Parent section ID', 'section:synthetic:other')],
    ['duplicate identity', (block) => setFact(block, 4, 'Section ID', readCourseOutline(block).curriculum.sections[0].id)],
    ['duplicate order', (block) => setFact(block, 4, 'Order', 1)],
    ['unknown status', (block) => setFact(block, 1, 'State', 'STARTED')],
    ['contradictory progress', (block) => setFact(block, 1, 'Progress (%)', 40)],
    ['null made zero', (block) => setFact(block, 3, 'Progress (%)', 0)],
    ['invalid numeric', (block) => setFact(block, 1, 'Progress (%)', 'Infinity')],
    ['wrong learner', (block) => setFact(block, 0, 'Learner ID', 'DEMO_USER_002')],
    ['cohort alias', (block) => setFact(block, 0, 'Context kind', 'cohort')],
    ['source version', (block) => setFact(block, 0, 'Source version', 2)],
    ['unknown children', (block) => setFact(block, 1, 'Lessons available', 'false')],
    ['extra attributes', (block) => block.querySelector('h4').setAttribute('onclick', 'never-run')],
    ['style', (block) => block.children[1].setAttribute('style', 'width:9000px')],
    ['image', (block) => block.children[1].children[2].append(block.ownerDocument.createElement('img'))],
    ['unapproved action', (block) => {
      const a = block.ownerDocument.createElement('a');
      a.setAttribute('href', '/route');
      a.textContent = 'See courses';
      block.children[0].children[3].append(a);
    }],
  ].forEach(([name, change]) => {
    test(`Outline rejects ${name} instead of repairing source`, async () => {
      const block = await raw();
      change(block);
      assert.throws(() => readCourseOutline(block));
    });
  });

  test('malformed source HTML is rejected while inert, before active reconstruction', async () => {
    const { doc } = environment();
    await assert.rejects(parseCourseOutlineEdsSection(examples[0].html.replace('<h3>', '<script>never-run</script><h3>'), doc));
    await assert.rejects(parseCourseOutlineEdsSection(null, doc));
    assert.equal(doc.body.children.length, 0);
  });

  test('encoded markup remains plain content and never becomes executable nodes', async () => {
    const html = examples[0].html.replace('Demo orientation</h3>', 'Controlled &amp; &lt; &gt; &quot; &#39; text</h3>');
    const block = await raw(0, html);
    decorate(block);
    assert.equal(block.querySelector('h3').textContent, 'Controlled & < > " \' text');
    assert.equal(block.querySelectorAll('script,em,img,a').length, 0);
  });

  test('decoration renders real H2/H3/H4 content and collapses known children independently', async () => {
    const block = await raw();
    const data = readCourseOutline(block);
    decorate(block);
    assert.equal(verifyCourseOutline(block), true);
    assert.equal(block.querySelector('h2').textContent, data.heading);
    assert.equal(
      block.querySelector('.course-outline-curriculum-title').textContent,
      pocModule21.cleanDisplayCopy(data.curriculum.title),
    );
    assert.deepEqual(
      block.querySelectorAll('h4').map((node) => node.textContent),
      data.curriculum.sections.flatMap((record) => (
        (record.lessons || []).map((child) => pocModule21.cleanDisplayCopy(child.title))
      )),
    );
    const buttons = block.querySelectorAll('.course-outline-toggle');
    assert.equal(buttons.length, 3);
    buttons.forEach((button) => {
      assert.equal(button.type, 'button');
      assert.equal(button.parentElement.tagName, 'H3');
      assert.equal(button.getAttribute('aria-expanded'), 'false');
      const panel = block.ownerDocument.getElementById(button.getAttribute('aria-controls'));
      assert.equal(panel.hidden, true);
      assert.equal(panel.querySelectorAll('a,button,input').length, 0);
    });
    activate(buttons[0]);
    activate(buttons[1]);
    assert.equal(buttons[0].getAttribute('aria-expanded'), 'true');
    assert.equal(buttons[1].getAttribute('aria-expanded'), 'true');
    activate(buttons[0]);
    assert.equal(buttons[0].getAttribute('aria-expanded'), 'false');
    assert.equal(buttons[1].getAttribute('aria-expanded'), 'true');
    assert.equal(block.ownerDocument.activeElement, buttons[0]);
  });

  test('Show more/less reveals only supplied sections, preserving order and expanded state', async () => {
    const block = await raw();
    decorate(block);
    const sections = block.querySelectorAll('.course-outline-section');
    const more = block.querySelector('.course-outline-more');
    assert.deepEqual(sections.map((node) => node.hidden), [false, false, false, true]);
    const toggle = block.querySelector('.course-outline-toggle');
    activate(toggle);
    activate(more);
    assert.equal(more.getAttribute('aria-expanded'), 'true');
    assert.deepEqual(sections.map((node) => node.hidden), [false, false, false, false]);
    assert.equal(sections[3].querySelector('button'), null);
    sections[3].querySelector('h3').focus();
    more.dispatch('click');
    assert.equal(sections[3].hidden, true);
    assert.equal(block.ownerDocument.activeElement, more);
    assert.equal(toggle.getAttribute('aria-expanded'), 'true');
  });

  test('collapse restores focus if a controlled descendant would otherwise be hidden', async () => {
    const block = await raw();
    decorate(block);
    const button = block.querySelector('.course-outline-toggle');
    activate(button);
    const panel = block.ownerDocument.getElementById(button.getAttribute('aria-controls'));
    panel.querySelector('h4').focus();
    button.dispatch('click');
    assert.equal(panel.hidden, true);
    assert.equal(block.ownerDocument.activeElement, button);
    assert.equal(button.listeners.has('keydown'), false);
  });

  test('header-only previews stay visible and unavailable details do not acquire a fake toggle', async () => {
    for (let index = 1; index <= 2; index += 1) {
      // eslint-disable-next-line no-await-in-loop
      const block = await raw(index);
      decorate(block);
      assert.equal(verifyCourseOutline(block), true);
      assert.equal(block.querySelectorAll('h3,h4,button,progress').length, 0);
      assert.equal(block.hidden, false);
    }
    const hr = await raw(3);
    decorate(hr);
    activate(hr.querySelector('.course-outline-more'));
    const unavailable = hr.querySelectorAll('.course-outline-section')[3];
    assert.equal(unavailable.querySelector('button'), null);
    assert.ok(unavailable.textContent.includes('Progress unavailable'));
    assert.ok(unavailable.textContent.includes('Section details unavailable'));
  });

  test('repeat decoration does not duplicate IDs, nodes, values or event listeners', async () => {
    const block = await raw();
    decorate(block);
    const before = snapshot(block);
    decorate(block);
    assert.deepEqual(snapshot(block), before);
    const other = await raw(3);
    block.ownerDocument.body.append(other);
    decorate(other);
    const ids = [...block.querySelectorAll('[id]'), ...other.querySelectorAll('[id]')].map((node) => node.id);
    assert.equal(new Set(ids).size, ids.length);
    const more = block.querySelector('.course-outline-more');
    activate(more);
    assert.equal(more.getAttribute('aria-expanded'), 'true');
  });

  test('invalid decoration logs a scoped diagnostic, clears raw content and leaves neighbors intact', async () => {
    const block = await raw();
    const neighbor = block.ownerDocument.createElement('p');
    neighbor.textContent = 'Unrelated existing block content';
    block.ownerDocument.body.append(neighbor);
    setFact(block, 1, 'Progress (%)', 40);
    const warning = mock.method(console, 'warn', () => undefined);
    decorate(block);
    assert.equal(block.dataset.learningState, 'invalid');
    assert.equal(block.children.length, 1);
    assert.equal(block.querySelector('[role="alert"]').textContent, 'This supplied course outline is unavailable.');
    assert.equal(neighbor.textContent, 'Unrelated existing block content');
    assert.equal(warning.mock.callCount(), 1);
  });

  test('invalid root attributes cannot retain hidden content, styles or event handlers', async () => {
    const block = await raw();
    block.hidden = true;
    block.setAttribute('style', 'display:none');
    block.setAttribute('onclick', 'never-run');
    const warning = mock.method(console, 'warn', () => undefined);
    decorate(block);
    assert.equal(block.dataset.learningState, 'invalid');
    assert.equal(block.hidden, false);
    assert.equal(block.hasAttribute('style'), false);
    assert.equal(block.hasAttribute('onclick'), false);
    assert.equal(block.querySelectorAll('[role="alert"]').length, 1);
    assert.equal(warning.mock.callCount(), 1);
  });

  test('preview registers and decorates every backend specimen before announcing readiness', async () => {
    const { doc } = environment();
    const main = doc.createElement('main');
    const intro = doc.createElement('div');
    const status = doc.createElement('p');
    status.setAttribute('data-outline-preview-status', '');
    intro.append(status);
    main.append(intro);
    examples.forEach((example) => {
      const template = doc.createElement('template');
      template.dataset.outlineExample = example.name;
      template.innerHTML = example.html;
      main.append(template);
    });
    doc.body.append(main);
    const css = [];
    const eds = {
      loadCSS: async (url) => { css.push(url); },
      decorateSections(container) {
        container.children.filter((node) => node.tagName === 'DIV').forEach((section) => {
          const children = [...section.children];
          section.replaceChildren();
          children.forEach((node) => {
            const wrapper = doc.createElement('div');
            wrapper.append(node);
            section.append(wrapper);
          });
          section.classList.add('section');
        });
      },
      decorateBlocks(container) {
        container.querySelectorAll(':scope > div.section > div > div').forEach((block) => {
          if (!block.classList.contains(COURSE_OUTLINE)) return;
          block.classList.add('block');
          block.dataset.blockName = COURSE_OUTLINE;
          block.dataset.blockStatus = 'initialized';
        });
      },
      loadSections: async () => undefined,
    };
    const fetch = mock.method(globalThis, 'fetch', () => { throw new Error('No API requests'); });
    const assets = await initializePreview(main, {
      eds, importBlock: async () => ({ default: decorate }),
    });
    const blocks = main.querySelectorAll(`.${COURSE_OUTLINE}`);
    assert.equal(blocks.length, 4);
    assert.ok(blocks.every((block) => verifyCourseOutline(block)));
    assert.ok(main.querySelectorAll('[data-outline-example]').every((node) => !node.hidden));
    assert.equal(main.dataset.outlinePreviewState, 'ready');
    assert.equal(css.length, 2);
    assert.equal(await initializePreview(main), assets);
    assert.equal(css.length, 2);
    assert.equal(fetch.mock.callCount(), 0);
  });
});

describePocSuite('exl-shell.test.mjs', () => {
  const assert = pocModule0.default;
  const { test } = pocModule2;
  const loadExlShell = pocModule8.default;
  /* eslint-env node */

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
});

describePocSuite('learning-block-assets.test.mjs', () => {
  const assert = pocModule0.default;
  const { readFileSync } = pocModule1;
  const { afterEach } = pocModule2;
  const { mock } = pocModule2;
  const { test } = pocModule2;
  const prepareAuthoredLearningBlocks = pocModule9.default;
  const { LEARNING_BLOCKS } = pocModule9;
  const { prepareLearningBlockAssets } = pocModule9;
  const { prepareEdsBlockAssets } = pocModule10;
  const { validateMockLearnerPage } = pocModule4;
  const { validateRawLearningBlock } = pocModule4;
  const { createDocument } = pocModule7;
  const { rawBlock } = pocModule7;
  const { snapshot } = pocModule7;
  const { validRecords } = pocModule11;
  /* eslint-env node */

  afterEach(() => mock.restoreAll());

  function staging(doc = createDocument()) {
    const main = doc.createElement('main');
    LEARNING_BLOCKS.forEach((name) => {
      const section = doc.createElement('div');
      section.append(rawBlock(name, validRecords(name), doc));
      main.append(section);
    });
    return main;
  }

  function register(main) {
    main.children.forEach((section) => {
      if (section.dataset.sectionStatus) return;
      section.classList.add('section');
      section.dataset.sectionStatus = 'initialized';
      const [block] = section.children;
      block.dataset.blockName = block.className;
      block.dataset.blockStatus = 'initialized';
      block.classList.add('block');
      const wrapper = main.ownerDocument.createElement('div');
      wrapper.append(block);
      section.append(wrapper);
    });
  }

  function harness() {
    const events = [];
    const calls = new Map();
    return {
      events,
      calls,
      dependencies: {
        decorateMain: register,
        eds: {
          async loadCSS(href) { events.push({ type: 'css', href }); },
          async loadSection(section) {
            assert.ok(section.querySelectorAll('div.block').every((block) => block.dataset.blockStatus === 'loaded'));
            section.dataset.sectionStatus = 'loaded';
          },
        },
        async importBlock(name) {
          events.push({ type: 'js', name });
          const module = await import(`../blocks/${name}/${name}.js`);
          return {
            default(block) {
              calls.set(block, (calls.get(block) || 0) + 1);
              return module.default(block);
            },
          };
        },
      },
    };
  }

  test('all eight local decorators and nine CSS files finish before shell startup', async () => {
    const state = harness();
    await prepareLearningBlockAssets(state.dependencies);
    state.events.push({ type: 'shell' });
    assert.equal(state.events[0].type, 'css');
    assert.ok(state.events[0].href.endsWith('/styles/learning-blocks.css'));
    const css = state.events.filter((event) => event.type === 'css').map((event) => event.href);
    assert.equal(css.length, 9);
    assert.equal(new Set(css).size, 9);
    assert.deepEqual(state.events.filter((event) => event.type === 'js').map((event) => event.name).sort(), [...LEARNING_BLOCKS].sort());
    assert.equal(state.events.at(-1).type, 'shell');
  });

  test('retained decorators handle all eight after codeBasePath mutation, with exact-once section loading', async () => {
    const state = harness();
    const assets = await prepareLearningBlockAssets(state.dependencies);
    const oldWindow = globalThis.window;
    globalThis.window = { hlx: { codeBasePath: 'https://shell.invalid' } };
    try {
      const main = staging();
      await assets.decorate(main);
      const first = snapshot(main);
      await assets.decorate(main);
      assert.deepEqual(snapshot(main), first);
      assert.equal(state.calls.size, 8);
      assert.ok([...state.calls.values()].every((count) => count === 1));
      assert.ok(main.querySelectorAll('div.block').every((block) => block.dataset.learningState === 'ready'));
      assert.ok(main.children.every((section) => section.dataset.sectionStatus === 'loaded'));
      assert.equal(state.events.filter((event) => event.type === 'js').length, 8);
      assert.equal(state.events.filter((event) => event.type === 'css').length, 9);
    } finally {
      globalThis.window = oldWindow;
    }
  });

  test('authored startup leaves unrelated existing blocks to the normal EDS lifecycle', async () => {
    const state = harness();
    const main = staging();
    register(main);
    const legacy = main.ownerDocument.createElement('div');
    legacy.className = 'cards block';
    legacy.dataset.blockName = 'cards';
    legacy.dataset.blockStatus = 'initialized';
    main.children[0].children[0].append(legacy);
    await prepareAuthoredLearningBlocks(main, state.dependencies);
    assert.equal(legacy.dataset.blockStatus, 'initialized');
    assert.equal(state.calls.size, 8);
    assert.equal(main.children[0].dataset.sectionStatus, 'initialized');
  });

  test('a normal page with no new authored block requests no new block CSS or decorators', async () => {
    const state = harness();
    const main = createDocument().createElement('main');
    const legacy = main.ownerDocument.createElement('div');
    legacy.className = 'pl-todays-plan';
    main.append(legacy);
    assert.equal(await prepareAuthoredLearningBlocks(main, state.dependencies), null);
    assert.deepEqual(state.events, []);
  });

  test('a generic loaded marker cannot disguise malformed new block output', async () => {
    const state = harness();
    const main = staging();
    main.children[0].querySelector('h3').textContent = '';
    const assets = await prepareLearningBlockAssets(state.dependencies);
    mock.method(console, 'warn', () => undefined);
    await assert.rejects(assets.decorate(main), /decoration did not complete/);
    const [block] = main.querySelectorAll('div.block');
    assert.equal(block.dataset.learningState, 'invalid');
    assert.notEqual(block.dataset.blockStatus, 'loaded');
  });

  test('malformed authored content stays an explicit per-block error without blocking valid neighbors', async () => {
    const state = harness();
    const main = staging();
    register(main);
    main.children[0].querySelector('h3').textContent = '';
    mock.method(console, 'warn', () => undefined);
    const assets = await prepareAuthoredLearningBlocks(main, state.dependencies);
    const blocks = main.querySelectorAll('div.block');
    assert.equal(blocks.filter((block) => block.dataset.learningState === 'invalid').length, 1);
    assert.equal(blocks.filter((block) => block.dataset.learningState === 'ready').length, 7);
    assert.ok(blocks.every((block) => block.dataset.blockStatus === 'loaded'));
    await assert.rejects(assets.decorate(main), /decoration did not complete/);
  });

  test('a failed shared stylesheet rejects preparation before any new decorator can run', async () => {
    const state = harness();
    state.dependencies.eds.loadCSS = async () => { throw new Error('Controlled CSS failure'); };
    await assert.rejects(prepareLearningBlockAssets(state.dependencies), /Controlled CSS failure/);
    assert.equal(state.events.filter((event) => event.type === 'js').length, 0);
  });

  test('uncontrolled or duplicated asset names are rejected before I/O', async () => {
    const state = harness();
    await assert.rejects(prepareEdsBlockAssets(['../other'], 'styles/learning-blocks.css', state.dependencies), /Invalid local EDS/);
    await assert.rejects(prepareEdsBlockAssets(['cards', 'cards'], 'styles/learning-blocks.css', state.dependencies), /Invalid local EDS/);
    assert.deepEqual(state.events, []);
  });

  LEARNING_BLOCKS.forEach((name) => {
    test(`the API validates ${name} metadata but still rejects malformed raw content`, () => {
      const validateEnvelope = () => validateMockLearnerPage({
        schemaVersion: 4,
        demoOnly: true,
        source: 'synthetic-demo',
        defaultPlan: { schemaVersion: 1, blocks: [...DEFAULT_BLOCKS] },
        optionalPlan: { schemaVersion: 1, blocks: [name] },
        layoutPlan: { schemaVersion: 1, blocks: [...DEFAULT_BLOCKS, name] },
        sections: [
          ...DEFAULT_BLOCKS.map((block, planIndex) => ({
            block, planIndex, html: 'Controlled default section, not parsed in this envelope test',
          })),
          { planIndex: DEFAULT_BLOCKS.length, block: name, html: `<div><div class="${name}"></div></div>` },
        ],
        omittedSections: [],
      });
      if (name === 'recommended-learning') assert.throws(validateEnvelope);
      else assert.doesNotThrow(validateEnvelope);
      const malformed = createDocument().createElement('div');
      malformed.className = name;
      assert.throws(() => validateRawLearningBlock(malformed, name));
    });
  });

  test('actual authoring aggregates register all definitions, models and filters without dangling references', () => {
    const read = (file) => JSON.parse(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'));
    const definitions = read('component-definition.json').groups.flatMap((group) => group.components);
    const models = read('component-models.json');
    const filters = read('component-filters.json');
    [definitions, models, filters].forEach((items) => {
      assert.equal(new Set(items.map((item) => item.id)).size, items.length);
    });
    LEARNING_BLOCKS.forEach((name) => {
      const source = read(`blocks/${name}/_${name}.json`);
      source.definitions.forEach((item) => {
        assert.deepEqual(definitions.find((row) => row.id === item.id), item);
      });
      source.models.forEach((item) => {
        assert.deepEqual(models.find((row) => row.id === item.id), item);
      });
      source.filters.forEach((item) => {
        assert.deepEqual(filters.find((row) => row.id === item.id), item);
      });
      assert.ok(filters.find((item) => item.id === 'section').components.includes(name));
    });
    const intro = models.find((item) => item.id === 'learning-intro');
    assert.ok(intro.fields.every((field) => field.name.startsWith('intro_')));
    assert.deepEqual(intro.fields.find((field) => field.name === 'intro_headingType').options.map((option) => option.value), ['h2']);
  });
});

describePocSuite('learning-blocks.test.mjs', () => {
  const assert = pocModule0.default;
  const { readFileSync } = pocModule1;
  const { afterEach } = pocModule2;
  const { mock } = pocModule2;
  const { test } = pocModule2;
  const spotlight = pocModule13.default;
  const stats = pocModule14.default;
  const continued = pocModule15.default;
  const recommended = pocModule16.default;
  const path = pocModule17.default;
  const skills = pocModule18.default;
  const categories = pocModule19.default;
  const achievements = pocModule20.default;
  const { LEARNING_BLOCKS } = pocModule9;
  const { LEARNING_CELLS } = pocModule21;
  const { course } = pocModule11;
  const { program } = pocModule11;
  const { validRecords } = pocModule11;
  const { minimalRecords } = pocModule11;
  const { createDocument } = pocModule7;
  const { fixtureCell } = pocModule7;
  const { rawBlock } = pocModule7;
  const { snapshot } = pocModule7;
  /* eslint-env node */

  const decorators = {
    'learning-spotlight': spotlight,
    'learning-stats': stats,
    'continue-learning': continued,
    'recommended-learning': recommended,
    'learning-path': path,
    'skills-development': skills,
    'explore-categories': categories,
    achievements,
  };
  afterEach(() => mock.restoreAll());

  function decorate(name, records = validRecords(name)) {
    const block = rawBlock(name, records);
    decorators[name](block);
    return block;
  }

  function invalid(name, records) {
    const warning = mock.method(console, 'warn', () => undefined);
    const block = decorate(name, records);
    assert.equal(block.dataset.learningState, 'invalid');
    assert.equal(block.querySelectorAll('[role="alert"]').length, 1);
    assert.equal(block.querySelectorAll('[data-learning-item]').length, 0);
    assert.ok(warning.mock.calls.length);
    return block;
  }

  LEARNING_BLOCKS.forEach((name) => {
    test(`${name}: supplied items decorate with a labeled region and semantic content`, () => {
      const block = decorate(name);
      assert.equal(block.dataset.learningState, 'ready');
      assert.equal(block.hidden, false);
      assert.equal(block.getAttribute('role'), 'region');
      assert.equal(block.querySelectorAll('h2').length, 1);
      assert.equal(block.querySelector('h2').id, block.getAttribute('aria-labelledby'));
      assert.equal(block.querySelectorAll('[data-learning-item]').length, validRecords(name).length);
      assert.equal(block.querySelectorAll('h1').length, 0);
    });

    test(`${name}: repeated decoration neither duplicates output nor adds listeners`, () => {
      const block = decorate(name);
      const first = snapshot(block);
      decorators[name](block);
      assert.deepEqual(snapshot(block), first);
    });

    test(`${name}: omitted optional fields produce no invented images, URLs or dates`, () => {
      const block = decorate(name, minimalRecords(name));
      assert.equal(block.dataset.learningState, 'ready');
      assert.equal(block.querySelectorAll('img').length, 0);
      assert.equal(block.querySelectorAll('a').length, 0);
      assert.equal(block.querySelectorAll('time').length, 0);
      assert.doesNotMatch(block.textContent, /undefined|NaN|Beginner|Welcome/);
    });

    test(`${name}: true empty content is hidden without sample learning data`, () => {
      [rawBlock(name, []), createDocument().createElement('div')].forEach((block) => {
        decorators[name](block);
        assert.equal(block.dataset.learningState, 'empty');
        assert.equal(block.hidden, true);
        assert.equal(block.children.length, 0);
      });
    });

    test(`${name}: extra authoring cells are rejected locally rather than silently discarded`, () => {
      const warning = mock.method(console, 'warn', () => undefined);
      const block = rawBlock(name, validRecords(name));
      block.children[1].append(fixtureCell(block.ownerDocument, 'Unexpected field'));
      assert.doesNotThrow(() => decorators[name](block));
      assert.equal(block.dataset.learningState, 'invalid');
      assert.ok(warning.mock.calls.length);
    });

    test(`${name}: authoring definition, item order and field collapse match the DOM contract`, () => {
      const model = JSON.parse(readFileSync(new URL(`../blocks/${name}/_${name}.json`, import.meta.url)));
      const definition = model.definitions.find((item) => item.id === name).plugins.xwalk.page;
      assert.equal(definition.resourceType, 'core/franklin/components/block/v1/block');
      assert.equal(definition.template.model, 'learning-intro');
      assert.deepEqual(model.filters[0].components, [`${name}-item`]);
      const { fields } = model.models[0];
      const names = new Set(fields.map((field) => field.name));
      const collapsed = fields.map((field) => field.name)
        .filter((field) => !['Alt', 'Text', 'Title', 'Type', 'MimeType'].some((suffix) => field.endsWith(suffix) && names.has(field.slice(0, -suffix.length))));
      const physical = [...new Set(collapsed.map((field) => field.split('_')[0]))];
      assert.ok(physical.length <= 4);
      assert.deepEqual(physical, LEARNING_CELLS[name]);
    });
  });

  test('Spotlight preserves program identity and rejects multiple featured records', () => {
    const block = decorate('learning-spotlight', [program]);
    assert.match(block.textContent, /Learning program/);
    assert.equal(block.querySelector('[data-learning-item]').dataset.loId, program.loId);
    invalid('learning-spotlight', [course, program]);
  });

  test('stats preserve explicit zero, fractional recorded hours and unavailable as distinct values', () => {
    const block = decorate('learning-stats');
    assert.equal(block.querySelector('[data-metric="completed-programs"]').querySelector('dd').textContent, '0');
    assert.equal(block.querySelector('[data-metric="active-programs"]').querySelector('dd').textContent, 'Unavailable');
    assert.equal(block.querySelector('[data-metric="recorded-learning-hours"]').querySelector('dd').textContent, '5.83');
    assert.equal(block.querySelectorAll('progress').length, 0);
  });

  ['NaN', 'Infinity', '-1', 'null', 'true', '2.5'].forEach((value) => {
    test(`stats reject invalid count ${value} rather than repairing it`, () => {
      invalid('learning-stats', [{ metric: 'enrolled-courses', label: 'Enrolled courses', value }]);
    });
  });

  test('stats reject unsupported or duplicated metric domains', () => {
    invalid('learning-stats', [{ metric: 'inferred-skills', label: 'Skills', value: 3 }]);
    const [record] = validRecords('learning-stats');
    invalid('learning-stats', [record, record]);
  });

  [
    { state: 'ENROLLED', progressPercent: 0 },
    { state: 'COMPLETED', progressPercent: 100 },
    { state: 'STARTED', progressPercent: 0 },
    { state: 'STARTED', progressPercent: 100 },
    { state: 'STARTED', progressPercent: null },
    { state: 'STARTED', progressPercent: -4 },
    { state: 'STARTED', progressPercent: 'Infinity' },
    { loId: program.loId },
  ].forEach((change) => {
    test(`Continue Learning rejects incompatible source ${JSON.stringify(change)}`, () => {
      invalid('continue-learning', [{ ...course, ...change }]);
    });
  });

  test('course progress is exact, named, not rounded and never inferred from title metadata', () => {
    const block = decorate('continue-learning', [{ ...course, progressPercent: '40.125' }]);
    const progress = block.querySelector('progress');
    assert.equal(progress.getAttribute('value'), '40.125');
    assert.equal(progress.getAttribute('max'), '100');
    assert.equal(progress.getAttribute('aria-label'), 'Learning progress for React Component Composition');
    assert.match(block.textContent, /40\.125% complete/);
    const legacy = decorate('continue-learning', [validRecords('continue-learning')[1]]);
    assert.equal(legacy.querySelectorAll('.learning-meta').length, 0);
    assert.match(legacy.textContent, /In progress/);
  });

  test('continue cards disclose complete source descriptions without hiding progress or supplied actions', () => {
    const [item] = validRecords('continue-learning');
    const block = rawBlock('continue-learning', [item]);
    block.children[1].children[0].querySelector('p')
      .setAttribute('data-aue-prop', 'content_description');
    continued(block);
    const details = block.querySelector('details');
    assert.ok(details);
    assert.equal(details.hasAttribute('open'), false);
    assert.equal(details.querySelector('summary').textContent, 'Course details');
    assert.equal(
      details.querySelector('.learning-description').textContent,
      'Compose reusable React interfaces with props and clear ownership of rendering responsibilities. Work through a hands-on case and review the result against explicit acceptance criteria.',
    );
    assert.equal(details.querySelector('p').getAttribute('data-aue-prop'), 'content_description');
    assert.equal(details.querySelectorAll('progress,a').length, 0);
    assert.equal(block.querySelector('progress').getAttribute('value'), String(item.progressPercent));
    assert.equal(block.querySelector('a').getAttribute('href'), item.action.href);
    assert.equal(block.querySelector('.continue-learning-format').textContent, item.deliveryFormat);
    assert.equal(block.querySelector('.continue-learning-format').getAttribute('aria-hidden'), 'true');
  });

  test('continue category filters preserve source order and keep uncategorized courses under All', () => {
    const items = [
      { ...course, loId: 'course:technology' },
      { ...course, loId: 'course:business', category: 'Business' },
      { ...course, loId: 'course:uncategorized', category: undefined },
    ];
    const block = decorate('continue-learning', items);
    const buttons = block.querySelector('.continue-learning-filters').querySelectorAll('button');
    assert.deepEqual(buttons.map((button) => button.textContent), ['All', 'Technology', 'Business']);
    const list = block.querySelector('.learning-grid');
    const visibleIds = () => list.children.filter((card) => !card.hidden)
      .map((card) => card.querySelector('article').dataset.loId);
    buttons[2].dispatch('click');
    assert.deepEqual(visibleIds(), ['course:business']);
    assert.deepEqual(buttons.map((button) => button.getAttribute('aria-pressed')), [
      'false', 'false', 'true',
    ]);
    buttons[0].dispatch('click');
    assert.deepEqual(visibleIds(), items.map((item) => item.loId));
    const single = decorate('continue-learning', [course]);
    assert.deepEqual(single.querySelectorAll('button').map((button) => button.textContent), [
      'Technology',
    ]);
    assert.equal(single.querySelector('button').getAttribute('aria-pressed'), 'true');
  });

  test('continue cards omit missing descriptions, categories and delivery badges without inventing controls', () => {
    const block = decorate('continue-learning', [{
      ...course, description: undefined, category: undefined, deliveryFormat: undefined,
    }]);
    assert.equal(block.dataset.learningState, 'ready');
    assert.equal(block.querySelectorAll('details,summary,button,.continue-learning-format').length, 0);
    assert.equal(block.querySelectorAll('progress').length, 1);
  });

  test('recommendations preserve source order, exact course/program types, reason and skills only when supplied', () => {
    const items = validRecords('recommended-learning');
    const block = decorate('recommended-learning', items);
    assert.deepEqual(
      block.querySelectorAll('h3').map((node) => node.textContent),
      items.map((item) => pocModule21.cleanDisplayCopy(item.title)),
    );
    assert.match(block.textContent, /Learning program/);
    assert.match(block.textContent, /Explicit contract-test selection/);
    assert.match(block.textContent, /React components/);
    assert.equal(block.querySelectorAll('progress').length, 0);
    const minimal = decorate('recommended-learning', minimalRecords('recommended-learning'));
    assert.doesNotMatch(minimal.textContent, /Recommendation context|recommended because|Enrolled/);
  });

  test('course/program ID prefixes are not reinterpreted', () => {
    invalid('recommended-learning', [{ ...course, loId: program.loId }]);
    invalid('learning-spotlight', [{ ...program, loId: course.loId }]);
  });

  ['#preview-target', '/learning-blocks#preview-target', './learning-blocks#preview-target', 'http://localhost:3000/learning-blocks#preview-target'].forEach((href) => {
    test(`navigation keeps the supplied valid destination ${href}`, () => {
      const block = decorate('recommended-learning', [{ ...course, action: { href, label: 'View supplied learning' } }]);
      const anchor = block.querySelector('a');
      assert.equal(anchor.getAttribute('href'), href);
      assert.equal(anchor.getAttribute('aria-label'), 'View supplied learning: React Component Composition');
    });
  });

  // eslint-disable-next-line no-script-url -- Deliberately invalid fixture, never executed.
  ['#', '', 'javascript:alert(1)', 'data:text/html,test', '//external.test/course', 'https://external.test/course', 'http://user:pass@localhost:3000/course', '/bad\\path'].forEach((href) => {
    test(`unsafe or placeholder navigation is rejected (${href || 'empty'})`, () => {
      invalid('recommended-learning', [{ ...course, action: { href, label: 'View supplied learning' } }]);
    });
  });

  test('a bare destination or missing action label does not become an invented CTA', () => {
    invalid('recommended-learning', [{ ...course, action: { href: '/learning-blocks', label: '/learning-blocks' } }]);
    invalid('recommended-learning', [{ ...course, action: { href: '/learning-blocks', label: '' } }]);
  });

  test('path sequence stays supplied even when nonalphabetical and overall progress is not averaged', () => {
    const records = validRecords('learning-path');
    const block = decorate('learning-path', [{ ...records[0], progressPercent: '17.125' }, records[4], records[1]]);
    assert.deepEqual(
      block.querySelector('ol').querySelectorAll('h3').map((node) => node.textContent),
      [records[4].title, records[1].title],
    );
    assert.equal(block.querySelector('.learning-path-summary').querySelector('progress').getAttribute('value'), '17.125');
    assert.equal(block.querySelector('ol').getAttribute('tabindex'), '0');
    assert.equal(block.querySelector('ol').getAttribute('aria-label'), 'Learning path steps');
    assert.doesNotMatch(block.textContent, /Locked|Supplied prerequisites/);
  });

  test('path keeps explicit enrolled zero, completed, unavailable, locked and missing progress distinct', () => {
    const items = [
      {
        kind: 'course', loId: course.loId, title: course.title, state: 'ENROLLED', progressPercent: 0,
      },
      {
        kind: 'course', loId: 'course:demo-v2-web-dom-events', title: 'Demo: DOM Events and Interface State', state: 'COMPLETED',
      },
      { kind: 'module', title: 'Supplied module contract fixture', state: 'UNAVAILABLE' },
      { kind: 'milestone', title: 'Explicit milestone contract fixture', access: 'LOCKED' },
    ];
    const block = decorate('learning-path', items);
    assert.equal(block.querySelectorAll('progress').length, 1);
    assert.equal(block.querySelector('progress').getAttribute('value'), '0');
    ['Enrolled (not started)', 'Completed', 'Unavailable', 'Locked', 'Milestone', 'Progress unavailable'].forEach((label) => assert.ok(block.textContent.includes(label)));
    assert.equal(block.querySelectorAll('a').length, 0);
    assert.doesNotMatch(block.textContent, /100%/);
  });

  test('path rejects contradictory states, misplaced summaries and invented catalog milestone IDs', () => {
    const [summary, step] = validRecords('learning-path');
    invalid('learning-path', [summary, { ...step, state: 'STARTED', progressPercent: 100 }]);
    invalid('learning-path', [step, summary]);
    invalid('learning-path', [summary, summary, step]);
    invalid('learning-path', [{ ...step, kind: 'milestone' }]);
    invalid('learning-path', [{ ...step, access: 'LOCKED', action: { href: '#preview-target', label: 'Resume' } }]);
  });

  test('a program summary without actual steps is empty, not an invented path', () => {
    const block = decorate('learning-path', [validRecords('learning-path')[0]]);
    assert.equal(block.dataset.learningState, 'empty');
    assert.equal(block.querySelectorAll('progress').length, 0);
  });

  test('skills distinguish declarations/interests/targets/assessments and keep null unassessed', () => {
    const block = decorate('skills-development');
    ['Declared skill', 'Learning interest', 'Learning target', 'Assessment-backed practice', 'Not assessed', 'Applied practice'].forEach((label) => assert.ok(block.textContent.includes(label)));
    assert.equal(block.querySelectorAll('meter').length, 1);
    assert.equal(block.querySelectorAll('progress').length, 0);
    assert.doesNotMatch(block.textContent, /official qualification/i);
    assert.equal(block.querySelector('time').getAttribute('datetime'), '2026-10-17T18:00:00.000Z');
  });

  test('skills keep explicit zero assessment and the supplied label without scoring or mapping', () => {
    const [record] = validRecords('skills-development');
    const block = decorate('skills-development', [{ ...record, score: 0, practiceLabel: 'Supplied practice label' }]);
    assert.equal(block.querySelector('meter').getAttribute('value'), '0');
    assert.match(block.textContent, /0 \/ 100/);
    assert.match(block.textContent, /Supplied practice label/);
    assert.doesNotMatch(block.textContent, /Foundation practice|Advanced practice/);
  });

  test('skill evidence remains available in native disclosures without turning declarations into scores', () => {
    const block = decorate('skills-development');
    const disclosures = block.querySelectorAll('details');
    assert.equal(disclosures.length, validRecords('skills-development').length);
    disclosures.forEach((details) => {
      assert.equal(details.hasAttribute('open'), false);
      assert.equal(details.querySelector('summary').textContent, 'Evidence and related learning');
      assert.ok(details.querySelectorAll('.learning-chip').length > 0);
    });
    const meter = block.querySelector('meter');
    assert.equal(meter.parentElement.classList.contains('learning-card-body'), true);
    assert.equal(meter.getAttribute('value'), String(validRecords('skills-development')[0].score));
    assert.doesNotMatch(disclosures[0].textContent, /official qualification/i);
  });

  test('completion evidence never creates proficiency and unavailable assessments have no meter', () => {
    ['COURSE_COMPLETION', 'ASSESSMENT'].forEach((evidence) => {
      const block = decorate('skills-development', [{ skill: 'React components', evidence }]);
      assert.equal(block.querySelectorAll('meter').length, 0);
      assert.match(block.textContent, evidence === 'ASSESSMENT' ? /Assessment unavailable/ : /Not assessed/);
    });
  });

  [
    { scoreScale: '' }, { practiceLabel: '' }, { assessedAt: '2026-02-31' },
    { score: 101 }, { score: -1 }, { provenance: 'official-exam' }, { evidence: ['GOAL'] },
  ].forEach((change) => {
    test(`skills reject partial, unsupported or invalid evidence ${JSON.stringify(change)}`, () => {
      invalid('skills-development', [{ ...validRecords('skills-development')[0], ...change }]);
    });
  });

  test('categories accept exactly the supplied taxonomy/counts and do not invent navigation or images', () => {
    const block = decorate('explore-categories');
    assert.equal(block.querySelectorAll('h3').length, 7);
    assert.equal(block.querySelectorAll('a').length, 0);
    assert.equal(block.querySelectorAll('img').length, 0);
    assert.match(block.textContent, /70 courses/);
    const missing = decorate('explore-categories', [{ category: 'Technology' }]);
    assert.doesNotMatch(missing.textContent, /courses/);
    const zero = decorate('explore-categories', [{ category: 'Technology', courseCount: 0 }]);
    assert.match(zero.textContent, /0 courses/);
    invalid('explore-categories', [{ category: 'Uncategorized' }]);
    invalid('explore-categories', [{ category: 'Technology' }, { category: 'Technology' }]);
  });

  test('achievements render only explicit awards, exact dates and nonofficial internal certificate evidence', () => {
    const block = decorate('achievements');
    assert.equal(block.querySelectorAll('article').length, 2);
    assert.equal(block.querySelectorAll('time').length, 2);
    assert.equal(block.querySelector('time').textContent, 'Awarded Sep 12, 2026');
    assert.doesNotMatch(block.textContent, /official credential/i);
    assert.match(block.textContent, /Certificate unavailable/);
    assert.doesNotMatch(block.textContent, /certificate:DEMO_USER_004:python-sequence/);
    assert.equal(block.querySelectorAll('a').length, 0);
    assert.doesNotMatch(block.textContent, /Download/);
  });

  test('unsupported certificate claims, missing internal evidence and noncompleted award relations are invalid', () => {
    const [record, internal] = validRecords('achievements');
    invalid('achievements', [{ ...record, state: 'STARTED' }]);
    invalid('achievements', [{ ...record, type: 'PROGRAM_COMPLETION' }]);
    invalid('achievements', [{ ...record, certificateStatus: 'OFFICIAL_CERTIFICATE' }]);
    invalid('achievements', [{ ...internal, certificateId: '' }]);
    invalid('achievements', [{ ...record, awardedAt: '2026-02-30' }]);
  });

  test('supplied local image/alt are retained and image failure removes media, not learning text', () => {
    const block = decorate('learning-spotlight', [{ ...course, image: { src: '/icons/search.svg', alt: 'Existing local asset used only for the media contract test' } }]);
    const image = block.querySelector('img');
    assert.equal(image.getAttribute('src'), '/icons/search.svg');
    assert.match(image.getAttribute('alt'), /media contract test/);
    assert.equal(image.getAttribute('loading'), 'lazy');
    mock.method(console, 'warn', () => undefined);
    image.dispatch('error');
    assert.equal(block.querySelectorAll('figure').length, 0);
    assert.equal(block.querySelector('article').classList.contains('learning-has-media'), false);
    assert.match(block.textContent, /React Component Composition/);
    assert.doesNotMatch(block.textContent, /Demo/);
  });

  test('external image sources and missing alternatives do not produce replacement artwork', () => {
    invalid('recommended-learning', [{ ...course, image: { src: 'https://external.test/image.png', alt: 'Unapproved' } }]);
    invalid('recommended-learning', [{ ...course, image: { src: '/icons/search.svg' } }]);
  });

  test('unsafe heading/field markup fails closed without affecting a neighboring block', () => {
    const doc = createDocument();
    const good = rawBlock('learning-stats', validRecords('learning-stats'), doc);
    const bad = rawBlock('continue-learning', [course], doc);
    const script = doc.createElement('script');
    script.textContent = 'unsafe fixture';
    bad.children[1].children[1].append(script);
    mock.method(console, 'warn', () => undefined);
    continued(bad);
    stats(good);
    assert.equal(bad.dataset.learningState, 'invalid');
    assert.equal(bad.querySelectorAll('script').length, 0);
    assert.equal(good.dataset.learningState, 'ready');
    const unsafe = rawBlock('learning-spotlight', [course], doc);
    unsafe.querySelector('h2').setAttribute('onclick', 'unsafe fixture');
    spotlight(unsafe);
    assert.equal(unsafe.dataset.learningState, 'invalid');
  });

  test('row and field instrumentation move to corresponding semantic content without page bootstrap', () => {
    const block = rawBlock('continue-learning', [course]);
    const row = block.children[1];
    row.setAttribute('data-aue-resource', 'urn:fixture:course');
    row.children[0].querySelector('h3').setAttribute('data-aue-prop', 'content_title');
    continued(block);
    assert.equal(block.querySelector('article').getAttribute('data-aue-resource'), 'urn:fixture:course');
    assert.equal(block.querySelector('h3').getAttribute('data-aue-prop'), 'content_title');
  });

  test('recorded hours preserve null as unavailable, independently from explicit zero', () => {
    [null, 0].forEach((value) => {
      const block = decorate('learning-stats', [{ metric: 'recorded-learning-hours', label: 'Recorded learning hours', value }]);
      assert.equal(block.querySelector('dd').textContent, value === null ? 'Unavailable' : '0');
    });
  });

  test('repeated blocks use distinct accessible heading IDs without colliding with existing content', () => {
    const doc = createDocument();
    const first = rawBlock('learning-spotlight', [course], doc);
    doc.body.append(first);
    spotlight(first);
    const { id } = first.querySelector('h2');
    const collision = doc.createElement('p');
    collision.id = `learning-heading-${Number(id.split('-').at(-1)) + 1}`;
    doc.body.append(collision);
    const second = rawBlock('learning-spotlight', [course], doc);
    doc.body.append(second);
    spotlight(second);
    assert.notEqual(second.querySelector('h2').id, id);
    assert.notEqual(second.querySelector('h2').id, collision.id);
  });

  test('supplied related-learning lists render while duplicate fact labels are invalid', () => {
    const doc = createDocument();
    const list = doc.createElement('ul');
    const item = doc.createElement('li');
    item.textContent = course.title;
    list.append(item);
    const block = rawBlock('skills-development', [{ skill: 'React components', evidence: ['GOAL'], related: list }], doc);
    skills(block);
    assert.equal(block.dataset.learningState, 'ready');
    assert.match(block.textContent, /React Component Composition/);
    assert.doesNotMatch(block.textContent, /Demo/);
    invalid('recommended-learning', [{ ...course, skills: ['React components', 'React components'] }]);
  });

  test('nonempty loose block text is malformed rather than a fabricated empty success', () => {
    const doc = createDocument();
    const block = doc.createElement('div');
    block.textContent = 'Malformed authoring fixture';
    mock.method(console, 'warn', () => undefined);
    spotlight(block);
    assert.equal(block.dataset.learningState, 'invalid');
  });

  test('named facts do not depend on paragraph order and reject unknown or duplicated keys', () => {
    const ordered = rawBlock('continue-learning', [course]);
    const facts = ordered.children[1].children[1];
    facts.replaceChildren(...[...facts.children].reverse());
    continued(ordered);
    assert.equal(ordered.dataset.learningState, 'ready');
    assert.equal(ordered.querySelector('progress').getAttribute('value'), '45');
    mock.method(console, 'warn', () => undefined);
    ['Unknown field:', 'State:'].forEach((key) => {
      const block = rawBlock('continue-learning', [course]);
      const paragraph = block.ownerDocument.createElement('p');
      const label = block.ownerDocument.createElement('strong');
      label.textContent = key;
      paragraph.append(label, block.ownerDocument.createTextNode(' STARTED'));
      block.children[1].children[1].append(paragraph);
      continued(block);
      assert.equal(block.dataset.learningState, 'invalid');
    });
  });
});

describePocSuite('mock-for-you.test.mjs', () => {
  const assert = pocModule0.default;
  const { test } = pocModule2;
  const initMockForYou = pocModule22.default;
  /* eslint-env node */

  class Element {
    constructor(tag) {
      this.tag = tag;
      this.tagName = tag.toUpperCase();
      this.nodeType = 1;
      this.children = [];
      this.textContent = '';
      this.attributes = [];
      if (tag === 'template') this.content = { childNodes: [] };
    }

    set innerHTML(html) {
      if (html === 'course-template') {
        const section = new Element('section');
        const card = new Element('article');
        const title = new Element('h4');
        title.append({ nodeType: 3, textContent: 'AEM' });
        const description = new Element('p');
        description.append({ nodeType: 3, textContent: 'Learning content' });
        card.append(title, description);
        section.append(card);
        this.content.childNodes = [section];
        return;
      }
      const tag = html.startsWith('<script') ? 'script' : 'h2';
      const node = new Element(tag);
      if (tag === 'h2') node.append({ nodeType: 3, textContent: '<script>For you</script>' });
      this.content.childNodes = [node];
    }

    get childNodes() {
      return this.children;
    }

    append(...children) {
      this.children.push(...children);
    }

    replaceChildren(...children) {
      this.children = children;
    }

    setAttribute(name, value) {
      this.attributes.push({ name, value });
    }

    hasAttribute(name) {
      return this.attributes.some((attribute) => attribute.name === name);
    }

    getAttribute(name) {
      return this.attributes.find((attribute) => attribute.name === name)?.value;
    }
  }

  test('mock page renders persona sections without search controls', async () => {
    const originalDocument = globalThis.document;
    const originalFetch = globalThis.fetch;
    const originalWindow = globalThis.window;
    const calls = [];
    globalThis.window = { location: { search: '?mockForYou=1' }, addEventListener() {} };
    globalThis.document = {
      createElement: (tag) => new Element(tag),
      createDocumentFragment: () => new Element('fragment'),
      createTextNode: (text) => ({ nodeType: 3, textContent: text }),
    };
    globalThis.fetch = async (url, options) => {
      calls.push({ url, options });
      const data = options.method === 'POST'
        ? [
          {
            type: 'section', index: 0, html: '<h2>&lt;script&gt;For you&lt;/script&gt;</h2>',
          },
          {
            type: 'section',
            index: 1,
            html: 'course-template',
          },
          { type: 'done' },
        ]
        : { personas: [{ id: 'developer', label: 'Developer' }] };
      return { ok: true, json: async () => data };
    };
    try {
      const main = new Element('main');
      initMockForYou(main);
      await new Promise((resolve) => { setTimeout(resolve, 0); });
      const section = main.children[0];
      const result = section.children[4];
      assert.equal(calls.length, 2);
      assert.equal(JSON.parse(calls[1].options.body).personaId, 'developer');
      assert.equal(JSON.parse(calls[1].options.body).query, '');
      assert.equal(section.children[2].textContent, 'Learner: Developer');
      assert.equal(section.children.some((child) => child.tag === 'form'), false);
      assert.equal(result.children[0].children[0].children[0].textContent, '<script>For you</script>');
      const card = result.children[0].children[1].children[0];
      assert.equal(card.children[0].children[0].textContent, 'AEM');
      assert.equal(card.children[1].children[0].textContent, 'Learning content');
    } finally {
      globalThis.document = originalDocument;
      globalThis.fetch = originalFetch;
      globalThis.window = originalWindow;
    }
  });

  test('URL persona controls generation and invalid values do not fall back', async () => {
    const originalDocument = globalThis.document;
    const originalFetch = globalThis.fetch;
    const originalWindow = globalThis.window;
    const listeners = {};
    const calls = [];
    globalThis.window = {
      location: { search: '?mockForYou=1&persona=business' },
      addEventListener: (name, callback) => { listeners[name] = callback; },
    };
    globalThis.document = {
      createElement: (tag) => new Element(tag),
      createDocumentFragment: () => new Element('fragment'),
      createTextNode: (text) => ({ nodeType: 3, textContent: text }),
    };
    globalThis.fetch = async (url, options) => {
      calls.push({ url, options });
      const data = options.method === 'POST'
        ? [{ type: 'section', index: 0, html: '<h2>For you</h2>' }]
        : {
          personas: [
            { id: 'developer', label: 'Developer' },
            { id: 'business', label: 'Business' },
          ],
        };
      return { ok: true, json: async () => data };
    };
    try {
      const main = new Element('main');
      initMockForYou(main);
      await new Promise((resolve) => { setTimeout(resolve, 0); });
      const section = main.children[0];
      assert.equal(JSON.parse(calls[1].options.body).personaId, 'business');
      assert.equal(section.children[2].textContent, 'Learner: Business');

      globalThis.window.location.search = '?mockForYou=1&persona=invalid';
      listeners.popstate();
      assert.equal(calls.length, 2);
      assert.match(section.children[3].textContent, /Unknown persona/);
      assert.equal(section.children[4].children.length, 0);

      globalThis.window.location.search = '?mockForYou=1&persona=developer';
      listeners.popstate();
      await new Promise((resolve) => { setTimeout(resolve, 0); });
      assert.equal(JSON.parse(calls[2].options.body).personaId, 'developer');
      assert.equal(section.children[2].textContent, 'Learner: Developer');
    } finally {
      globalThis.document = originalDocument;
      globalThis.fetch = originalFetch;
      globalThis.window = originalWindow;
    }
  });

  test('mock page rejects an unsupported HTML section', async () => {
    const originalDocument = globalThis.document;
    const originalFetch = globalThis.fetch;
    const originalWindow = globalThis.window;
    globalThis.window = { location: { search: '?mockForYou=1' }, addEventListener() {} };
    globalThis.document = {
      createElement: (tag) => new Element(tag),
      createDocumentFragment: () => new Element('fragment'),
      createTextNode: (text) => ({ nodeType: 3, textContent: text }),
    };
    globalThis.fetch = async (url, options) => ({
      ok: true,
      json: async () => (options.method === 'POST'
        ? [{
          type: 'section', index: 0, html: '<script></script>',
        }]
        : { personas: [{ id: 'developer', label: 'Developer' }] }),
    });
    try {
      const main = new Element('main');
      initMockForYou(main);
      await new Promise((resolve) => { setTimeout(resolve, 0); });
      assert.match(main.children[0].children[3].textContent, /unsupported section/);
      assert.equal(main.children[0].children[4].children.length, 0);
    } finally {
      globalThis.document = originalDocument;
      globalThis.fetch = originalFetch;
      globalThis.window = originalWindow;
    }
  });
});

describePocSuite('mock-learner-page.test.mjs', () => {
  const assert = pocModule0.default;
  const { afterEach } = pocModule2;
  const { beforeEach } = pocModule2;
  const { mock } = pocModule2;
  const { test } = pocModule2;
  const initMockLearnerPage = pocModule23.default;
  const prepareLocalEdsAssets = pocModule10.default;
  const { PERSONALIZED_HERO } = pocModule12;
  const { DEMO_LEARNERS } = pocModule4;
  const { DEFAULT_FOR_YOU_QUERY } = pocModule4;
  const { MockLearnerPageError } = pocModule4;
  const { isMockLearnerPageEnabled } = pocModule4;
  const { requestMockLearnerPage } = pocModule4;
  const { validateMockLearnerPage } = pocModule4;
  /* eslint-env node */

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

    querySelector(selector) {
      if (selector === '.personalized-hero-header > h1') {
        return this.querySelectorAll('*').find((node) => node.tagName === 'H1'
          && node.parentElement?.classList.contains('personalized-hero-header')) || null;
      }
      if (selector === '.continue-learning') {
        return this.querySelectorAll('*').find((node) => node.classList.contains('continue-learning')) || null;
      }
      throw new Error(`Unsupported test selector: ${selector}`);
    }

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
      schemaVersion: 4,
      demoOnly: true,
      source: 'synthetic-demo',
      defaultPlan: { schemaVersion: 1, blocks: [...DEFAULT_BLOCKS] },
      optionalPlan: { schemaVersion: 1, blocks: [block] },
      layoutPlan: { schemaVersion: 1, blocks: [...DEFAULT_BLOCKS, block] },
      sections: [
        ...DEFAULT_BLOCKS.map((name, planIndex) => ({ planIndex, block: name, html })),
        { planIndex: DEFAULT_BLOCKS.length, block, html },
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

  function pageSections(main) {
    return [...pageResults(main).children].flatMap((node) => (
      node.classList.contains('mock-learner-adaptive-group') ? [...node.children] : [node]
    ));
  }

  function retryButton(main) {
    return pageControls(main).querySelectorAll('*').find((node) => node.tagName === 'BUTTON' && node.textContent === 'Retry');
  }

  // Generation starts automatically on mount; only the controls must exist.
  function startPage(main) {
    assert.ok(pageControls(main));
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
      const header = doc.createElement('header');
      header.className = 'personalized-hero-header';
      const heading = doc.createElement('h1');
      heading.textContent = section.html;
      header.append(heading);
      block.append(header);
    }
    outer.append(block);
    return outer;
  }

  beforeEach(() => {
    const location = new URL('http://localhost:3000/for-you?mockLearnerPage=1&learner=DEMO_USER_001');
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
    assert.equal(isMockLearnerPageEnabled(new URL('http://localhost:3000/for-you?mockLearnerPage=1')), true);
    assert.equal(isMockLearnerPageEnabled(new URL('http://127.0.0.1:3000/for-you?mockLearnerPage=1')), true);
    assert.equal(isMockLearnerPageEnabled(new URL('https://example.test/for-you?mockLearnerPage=1')), false);
    assert.equal(isMockLearnerPageEnabled(new URL('http://localhost:3000/for-you')), false);
    assert.equal(isMockLearnerPageEnabled(new URL('http://localhost:3000/for-you?learner=DEMO_USER_010')), false);
    assert.equal(isMockLearnerPageEnabled(new URL('http://localhost:3000/for-you?mockLearnerPage=0&learner=DEMO_USER_004')), false);
    assert.equal(isMockLearnerPageEnabled(new URL('http://localhost:3000/for-you?mockLearnerPage=1&mockForYou=1')), false);
  });

  test('streamed partial content is discarded on failure and learner change', async () => {
    window.location = new URL('http://localhost:3000/for-you?mockLearnerPage=1&guideStream=1&learner=DEMO_USER_012');
    let rejectFirst;
    let firstSignal;
    const main = document.createElement('main');
    const controller = await initMockLearnerPage(main, {
      prepareAssets: async () => ({ decorate: async () => {}, dispose: () => {} }),
      parseSection: controlledSection,
      requestStream: async (id, { onSection, signal }) => {
        await onSection({ block: PERSONALIZED_HERO, html: id });
        if (id === 'DEMO_USER_012') {
          firstSignal = signal;
          await new Promise((resolve, reject) => { rejectFirst = reject; });
        } else {
          throw new Error('incomplete stream');
        }
      },
    });
    await new Promise((resolve) => { setTimeout(resolve, 0); });
    assert.equal(pageResults(main).children.length, 1);
    assert.equal(pageResults(main).children[0].children[0].className, PERSONALIZED_HERO);
    const controls = pageControls(main);
    const skeleton = controls.querySelectorAll('*').find((node) => node.classList.contains('mock-learner-skeleton'));
    assert.ok(skeleton.attributes.some(({ name, value }) => name === 'aria-hidden' && value === 'true'));
    const status = controls.querySelectorAll('*').find((node) => node.attributes
      .some(({ name, value }) => name === 'role' && value === 'status'));
    assert.equal(status.textContent, '');
    assert.equal(controls.parentElement.children.at(-1), controls);
    await controller.load('DEMO_USER_013');
    assert.equal(firstSignal.aborted, true);
    assert.equal(main.dataset.mockLearnerState, 'error');
    assert.equal(pageResults(main).children.length, 0);
    assert.equal(retryButton(main).hidden, false);
    assert.ok(pageControls(main).querySelectorAll('*').some((node) => node.attributes
      .some(({ name, value }) => name === 'role' && value === 'alert')));
    rejectFirst(new Error('old stream failed'));
    await new Promise((resolve) => { setTimeout(resolve, 0); });
    assert.equal(pageResults(main).children.length, 0);
  });

  test('restarts a temporarily unavailable stream once after clearing partial sections', async () => {
    window.location = new URL('http://localhost:3000/for-you?mockLearnerPage=1&guideStream=1&learner=DEMO_USER_012');
    let attempts = 0;
    let waits = 0;
    const main = document.createElement('main');
    const controller = await initMockLearnerPage(main, {
      prepareAssets: async () => ({ decorate: async () => {}, dispose: () => {} }),
      parseSection: controlledSection,
      waitForGuideRetry: async () => {
        waits += 1;
        assert.equal(pageResults(main).children.length, 0);
      },
      requestStream: async (id, { onSection }) => {
        attempts += 1;
        await onSection({ block: PERSONALIZED_HERO, html: `Hero ${attempts}` });
        if (attempts === 1) {
          await onSection({ block: 'skills-development', html: 'Old section' });
          throw new GuideRetryableError('Invalid reference');
        }
        await onSection({ block: 'learning-stats', html: 'New section' });
      },
    });
    await controller.ready;
    assert.equal(attempts, 2);
    assert.equal(waits, 1);
    assert.equal(main.dataset.mockLearnerState, 'ready');
    assert.equal(pageResults(main).children.length, 2);
    assert.equal(pageResults(main).children[0].children[0].textContent, 'Hero 2');
    assert.equal(pageResults(main).children[1].children[0].textContent, 'New section');
  });

  test('shows retry after two transient failures and discards both partial pages', async () => {
    window.location = new URL('http://localhost:3000/for-you?mockLearnerPage=1&guideStream=1&learner=DEMO_USER_012');
    let attempts = 0;
    const main = document.createElement('main');
    const controller = await initMockLearnerPage(main, {
      prepareAssets: async () => ({ decorate: async () => {}, dispose: () => {} }),
      parseSection: controlledSection,
      waitForGuideRetry: async () => {},
      requestStream: async (id, { onSection }) => {
        attempts += 1;
        await onSection({ block: PERSONALIZED_HERO, html: 'Partial' });
        throw new GuideRetryableError('Unavailable');
      },
    });
    await controller.ready;
    assert.equal(attempts, 2);
    assert.equal(main.dataset.mockLearnerState, 'error');
    assert.equal(pageResults(main).children.length, 0);
    assert.equal(retryButton(main).hidden, false);
  });

  test('cancels a pending automatic retry when the learner changes', async () => {
    window.location = new URL('http://localhost:3000/for-you?mockLearnerPage=1&guideStream=1&learner=DEMO_USER_012');
    let startedWaiting;
    const waiting = new Promise((resolve) => { startedWaiting = resolve; });
    const requests = [];
    const main = document.createElement('main');
    const controller = await initMockLearnerPage(main, {
      prepareAssets: async () => ({ decorate: async () => {}, dispose: () => {} }),
      parseSection: controlledSection,
      waitForGuideRetry: (signal) => new Promise((resolve) => {
        signal.addEventListener('abort', resolve, { once: true });
        startedWaiting();
      }),
      requestStream: async (id, { onSection }) => {
        requests.push(id);
        await onSection({ block: PERSONALIZED_HERO, html: id });
        if (id === 'DEMO_USER_012') throw new GuideRetryableError('Unavailable');
        await onSection({ block: 'learning-stats', html: 'New learner' });
      },
    });
    await waiting;
    await controller.load('DEMO_USER_013');
    assert.deepEqual(requests, ['DEMO_USER_012', 'DEMO_USER_013']);
    assert.equal(main.dataset.mockLearnerState, 'ready');
    assert.equal(pageResults(main).children[0].children[0].textContent, 'DEMO_USER_013');
  });

  test('stream loading skeleton is removed after the final section', async () => {
    window.location = new URL('http://localhost:3000/for-you?mockLearnerPage=1&guideStream=1&learner=DEMO_USER_012');
    let finish;
    const gate = new Promise((resolve) => { finish = resolve; });
    const main = document.createElement('main');
    const controller = await initMockLearnerPage(main, {
      prepareAssets: async () => ({ decorate: async () => {}, dispose: () => {} }),
      parseSection: controlledSection,
      requestStream: async (id, { onSection }) => {
        await onSection({ block: PERSONALIZED_HERO, html: 'Welcome' });
        await gate;
        await onSection({ block: 'skills-development', html: 'Skills development' });
      },
    });
    await new Promise((resolve) => { setTimeout(resolve, 0); });
    assert.equal(main.dataset.mockLearnerState, 'loading');
    assert.ok(pageControls(main).querySelectorAll('*')
      .some((node) => node.classList.contains('mock-learner-skeleton')));
    finish();
    await controller.ready;
    assert.equal(main.dataset.mockLearnerState, 'ready');
    assert.equal(main.querySelectorAll('*')
      .some((node) => node.classList.contains('mock-learner-page-controls')), false);
    assert.equal(pageResults(main).children[0].children[0].className, PERSONALIZED_HERO);
    assert.equal(pageResults(main).children[1].children[0].textContent, 'Skills development');
  });

  test('the removed context guide mode reports an error instead of loading another page', async () => {
    window.location = new URL('http://localhost:3000/for-you?mockLearnerPage=1&contextGuide=1&learner=DEMO_USER_012');
    const main = document.createElement('main');
    const requestPage = () => { throw new Error('Unexpected page request'); };
    const controller = await initMockLearnerPage(main, {
      requestPage,
      prepareAssets: async () => ({ decorate: async () => {}, dispose: () => {} }),
    });
    await controller.ready;
    assert.equal(main.dataset.mockLearnerState, 'error');
    const alert = pageControls(main).querySelectorAll('*').find((node) => node.attributes
      .some(({ name, value }) => name === 'role' && value === 'alert'));
    assert.match(alert.textContent, /Context guide mode is no longer available/);
  });

  test('guide stream keeps source headings and does not display generated editorial text', async () => {
    window.location = new URL('http://localhost:3000/for-you?mockLearnerPage=1&guideStream=1&learner=DEMO_USER_012');
    const main = document.createElement('main');
    const controller = await initMockLearnerPage(main, {
      prepareAssets: async () => ({ decorate: async () => {}, dispose: () => {} }),
      parseSection: controlledSection,
      requestStream: async (id, { onSection }) => {
        await onSection({ block: PERSONALIZED_HERO, html: 'Welcome' });
        await onSection({
          block: 'skills-development',
          html: 'Skills development',
          editorial: { heading: 'Generated heading', paragraphs: [{ text: 'Generated explanation' }] },
        });
      },
    });
    await controller.ready;
    assert.equal(main.dataset.mockLearnerState, 'ready');
    assert.equal(pageResults(main).children[1].children[0].textContent, 'Skills development');
  });

  test('all ten URL profiles flow through the existing API utility and reload independently', async () => {
    const expectedIds = Array.from({ length: 10 }, (_, index) => `DEMO_USER_${String(index + 1).padStart(3, '0')}`);
    assert.deepEqual(DEMO_LEARNERS.map(({ id }) => id), expectedIds);
    for (let index = 0; index < DEMO_LEARNERS.length; index += 1) {
      const { id, label } = DEMO_LEARNERS[index];
      window.location = new URL(`http://localhost:3000/for-you?mockLearnerPage=1&learner=${id}&campaign=demo#learning`);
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
      startPage(main);
      // eslint-disable-next-line no-await-in-loop
      await controller.ready;
      assert.equal(main.dataset.mockLearnerState, 'ready');
      assert.equal(main.querySelectorAll('*').some((node) => node.classList.contains('mock-learner-page-controls')), false);
      assert.equal(pageResults(main).children[0].children[0].textContent, `${id}: ${label}`);
      assert.equal(calls.length, 1);
      assert.equal(calls[0].url, `http://127.0.0.1:9081/api/mock/learners/${id}/page`);
      assert.equal(calls[0].options.cache, 'no-store');
      assert.equal(calls[0].options.method, 'POST');
      assert.equal(calls[0].options.headers['Content-Type'], 'application/json');
      const body = JSON.parse(calls[0].options.body);
      assert.equal(body.query, DEFAULT_FOR_YOU_QUERY);
      assert.equal(body.pageContextHistory.schemaVersion, 1);
      assert.deepEqual(body.pageContextHistory.pages, []);
      assert.equal(window.location.searchParams.get('campaign'), 'demo');
      assert.equal(window.location.hash, '#learning');
    }
  });

  test('URL-selected learner renders without a synthetic learner-switch menu', async () => {
    window.location = new URL('http://localhost:3000/for-you?mockLearnerPage=1&learner=DEMO_USER_001');
    const main = document.createElement('main');
    const calls = [];
    const controller = await initMockLearnerPage(main, {
      prepareAssets: async () => ({ decorate: async () => {} }),
      requestPage: async (id) => {
        calls.push(id);
        return responseFor('skills-development', id);
      },
      parseSection: controlledSection,
    });
    await controller.ready;
    assert.equal(main.querySelectorAll('*')
      .some((node) => node.classList.contains('mock-learner-demo-navigation')), false);
    assert.equal(main.textContent.includes('Switch synthetic learner'), false);
    assert.equal(main.dataset.mockLearnerState, 'ready');
    assert.equal(pageResults(main).children[0].children[0].textContent, 'DEMO_USER_001');
    assert.deepEqual(
      pageResults(main).children.map((node) => node.dataset.composition),
      [...DEFAULT_BLOCKS.map(() => 'default'), 'ai-selected'],
    );
    assert.deepEqual(calls, ['DEMO_USER_001']);
  });

  test('page utility sends the generic query without learner context, with no-store and cancellation', async () => {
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
    assert.deepEqual(calls[0].options, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: 'Recommend relevant learning content and next steps for this learner based on the available learning context.',
        pageContextHistory: { schemaVersion: 1, pages: [] },
      }),
      cache: 'no-store',
      signal: controller.signal,
    });
  });

  test('page utility rejects unknown learner selection without fetching', async () => {
    let fetched = false;
    await assert.rejects(requestMockLearnerPage('course:1', {
      fetchImpl: async () => { fetched = true; },
    }), /Unknown learner/);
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
    response.layoutPlan.blocks = [...DEFAULT_BLOCKS, ...response.optionalPlan.blocks];
    response.sections.push({ planIndex: DEFAULT_BLOCKS.length + 2, block: 'cards', html: 'another occurrence' });
    response.omittedSections.push({
      planIndex: DEFAULT_BLOCKS.length + 1, block: 'columns', status: 'blocked', reason: 'unavailable',
    });
    assert.equal(validateMockLearnerPage(response), response);
    response.optionalPlan.blocks = ['cards'];
    response.layoutPlan.blocks = [...DEFAULT_BLOCKS, 'cards'];
    response.sections = response.sections.slice(0, DEFAULT_BLOCKS.length);
    response.omittedSections = [{
      planIndex: DEFAULT_BLOCKS.length, block: 'cards', status: 'empty', reason: 'no_learner_activity',
    }];
    assert.equal(validateMockLearnerPage(response), response);
    response.sections = [];
    assert.throws(() => validateMockLearnerPage(response), MockLearnerPageError);
  });

  test('mixed default/AI layouts preserve exact visual and focus order without frontend reordering', async () => {
    const [hero, cohorts, recommendations, paths] = DEFAULT_BLOCKS;
    await Promise.all([
      [hero, recommendations, 'cards', paths, 'columns', cohorts],
      [hero, paths, 'columns', cohorts, 'cards', recommendations],
    ].map(async (names) => {
      const response = {
        ...responseFor(),
        layoutPlan: { schemaVersion: 1, blocks: names },
        optionalPlan: {
          schemaVersion: 1, blocks: names.filter((name) => !DEFAULT_BLOCKS.includes(name)),
        },
        sections: names.map((block, planIndex) => ({ block, planIndex, html: block })),
      };
      const main = document.createElement('main');
      const controller = await initMockLearnerPage(main, {
        prepareAssets: async () => ({ decorate: async () => {} }),
        requestPage: async () => response,
        parseSection: controlledSection,
      });
      await controller.ready;
      assert.equal(main.dataset.mockLearnerState, 'ready');
      assert.deepEqual(pageResults(main).children.map((node) => node.children[0].className), names);
      assert.deepEqual(
        pageResults(main).children.map((node) => node.dataset.composition),
        names.map((name) => (DEFAULT_BLOCKS.includes(name) ? 'default' : 'ai-selected')),
      );
    }));
  });

  test('adjacent AI sections share adaptive runs after decoration without crossing defaults or retaining old groups', async () => {
    const [hero, cohorts, recommendations, paths] = DEFAULT_BLOCKS;
    const names = [hero, 'cards', 'learning-stats', paths, 'skills-development', cohorts, 'columns', 'cards', recommendations];
    let response = {
      ...responseFor(),
      layoutPlan: { schemaVersion: 1, blocks: names },
      optionalPlan: {
        schemaVersion: 1, blocks: names.filter((name) => !DEFAULT_BLOCKS.includes(name)),
      },
      sections: names.map((block, planIndex) => ({ block, planIndex, html: `Source ${planIndex}` })),
    };
    const disposedSections = [];
    const main = document.createElement('main');
    const controller = await initMockLearnerPage(main, {
      prepareAssets: async () => ({
        decorate: async (staging) => {
          assert.ok([...staging.children].every((node) => node.dataset.composition));
        },
        dispose: (container) => {
          disposedSections.push(container.querySelectorAll('*')
            .filter((node) => node.dataset.composition).length);
        },
      }),
      requestPage: async () => response,
      parseSection: controlledSection,
    });
    await controller.ready;
    assert.equal(main.dataset.mockLearnerState, 'ready');
    assert.deepEqual(pageSections(main).map((node) => node.children[0].className), names);
    const groups = [...pageResults(main).children]
      .filter((node) => node.classList.contains('mock-learner-adaptive-group'));
    assert.deepEqual(
      groups.map((group) => group.children.map((node) => node.children[0].textContent)),
      [['Source 1', 'Source 2'], ['Source 6', 'Source 7']],
    );
    assert.deepEqual(
      pageResults(main).children.filter((node) => node.dataset.composition)
        .map((node) => node.children[0].className),
      [hero, paths, 'skills-development', cohorts, recommendations],
    );
    response = responseFor();
    await controller.load('DEMO_USER_002');
    assert.equal(disposedSections.at(-1), names.length);
    assert.ok([...pageResults(main).children].every((node) => node.dataset.composition));
    assert.deepEqual(pageSections(main).map((node) => node.children[0].className), [
      ...DEFAULT_BLOCKS, 'cards',
    ]);
  });

  test('mixed layouts preserve early optional omission gaps but reject omitted late defaults', () => {
    const [hero, cohorts, recommendations, paths] = DEFAULT_BLOCKS;
    const names = [hero, 'cards', paths, recommendations, cohorts];
    const response = {
      ...responseFor(),
      layoutPlan: { schemaVersion: 1, blocks: names },
      sections: names.flatMap((block, planIndex) => (
        block === 'cards' ? [] : [{ block, planIndex, html: block }]
      )),
      omittedSections: [{
        planIndex: 1, block: 'cards', status: 'empty', reason: 'no_learner_activity',
      }],
    };
    assert.equal(validateMockLearnerPage(response), response);
    response.sections = response.sections.filter((section) => section.block !== cohorts);
    response.omittedSections.push({
      planIndex: 4, block: cohorts, status: 'empty', reason: 'no_recommendations',
    });
    assert.throws(() => validateMockLearnerPage(response));
  });

  test('wide learning sections break adaptive panel runs while default carousels keep full-width placement', async () => {
    const names = [
      PERSONALIZED_HERO, 'learning-stats', 'skills-development', 'continue-learning',
      'cards', 'learning-path', ...DEFAULT_BLOCKS.slice(1),
    ];
    const main = document.createElement('main');
    const controller = await initMockLearnerPage(main, {
      prepareAssets: async () => ({ decorate: async () => {} }),
      requestPage: async () => ({
        ...responseFor(),
        layoutPlan: { schemaVersion: 1, blocks: names },
        optionalPlan: {
          schemaVersion: 1, blocks: names.filter((name) => !DEFAULT_BLOCKS.includes(name)),
        },
        sections: names.map((block, planIndex) => ({ block, planIndex, html: block })),
      }),
      parseSection: controlledSection,
    });
    await controller.ready;
    assert.equal(main.dataset.mockLearnerState, 'ready');
    assert.deepEqual(pageSections(main).map((node) => node.children[0].className), names);
    const groups = [...pageResults(main).children]
      .filter((node) => node.classList.contains('mock-learner-adaptive-group'));
    assert.equal(groups.length, 1);
    assert.deepEqual(groups[0].children.map((node) => node.children[0].className), [
      'learning-stats', 'skills-development',
    ]);
    assert.deepEqual(
      pageResults(main).children.filter((node) => node.dataset.layoutWidth === 'wide')
        .map((node) => node.children[0].className),
      ['continue-learning', 'learning-path'],
    );
    assert.ok(pageSections(main).filter((node) => node.dataset.composition === 'default')
      .every((node) => node.dataset.layoutWidth === 'full'));
  });

  test('response validation rejects unknown blocks, broken indexes, wrong metadata and malformed payloads', () => {
    const changes = [
      (page) => { page.schemaVersion = 1; },
      (page) => { page.demoOnly = false; },
      (page) => { page.source = 'live'; },
      (page) => { page.optionalPlan.blocks[0] = 'hero'; },
      (page) => { page.optionalPlan.blocks[0] = PERSONALIZED_HERO; },
      (page) => { delete page.layoutPlan; },
      (page) => { page.layoutPlan.blocks.reverse(); },
      (page) => { page.layoutPlan.blocks[1] = 'cards'; },
      (page) => { page.layoutPlan.blocks.push(DEFAULT_BLOCKS[1]); },
      (page) => { page.layoutPlan.blocks[DEFAULT_BLOCKS.length] = 'columns'; },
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

  test('sidebar greeting uses the rendered Hero source and clears the previous learner on failure', async () => {
    const main = document.createElement('main');
    let fail = false;
    const controller = await initMockLearnerPage(main, {
      prepareAssets: async () => ({ decorate: async () => {} }),
      parseSection: controlledSection,
      requestPage: async (id) => {
        if (fail) throw new MockLearnerPageError('Controlled unavailable service.');
        return responseFor('cards', id === 'DEMO_USER_001' ? 'Welcome, Developer' : 'Welcome, Business');
      },
    });
    await controller.ready;
    const greetings = () => main.querySelectorAll('*')
      .filter((node) => node.classList.contains('mock-my-hub-greeting'))
      .map((node) => node.textContent);
    assert.deepEqual(greetings(), ['Welcome, Developer']);
    await controller.load('DEMO_USER_002');
    assert.deepEqual(greetings(), ['Welcome, Business']);
    fail = true;
    await controller.load('DEMO_USER_003');
    assert.equal(main.dataset.mockLearnerState, 'error');
    assert.deepEqual(greetings(), ['Your Learning']);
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
    startPage(main);
    const earlier = controller.ready;
    await new Promise((resolve) => { setTimeout(resolve, 0); });
    window.location = new URL('http://localhost:3000/for-you?mockLearnerPage=1&learner=DEMO_USER_002');
    const reloading = controller.load(window.location.searchParams.get('learner'));
    assert.equal(requests[0].signal.aborted, true);
    assert.equal(pageResults(main).children.length, 0);
    requests[1].resolve(responseFor('cards', 'Business result'));
    await reloading;
    assert.equal(pageResults(main).children[0].children[0].textContent, 'Business result');
    requests[0].resolve(responseFor('cards', 'Stale Developer result'));
    await earlier;
    assert.equal(pageResults(main).children[0].children[0].textContent, 'Business result');
    assert.equal(window.location.search.includes('learner=DEMO_USER_002'), true);
  });

  test('a URL-selected reload preserves query flags and ignores earlier delayed decoration', async () => {
    window.location = new URL('http://localhost:3000/for-you?mockLearnerPage=1&campaign=demo&learner=DEMO_USER_004&learner=DEMO_USER_005#learning');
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
    startPage(main);
    const earlier = controller.ready;
    await started;
    window.location = new URL('http://localhost:3000/for-you?mockLearnerPage=1&campaign=demo&learner=DEMO_USER_007&learner=DEMO_USER_010#learning');
    await controller.load(window.location.searchParams.get('learner'));
    finishEarlierDecoration();
    await earlier;
    assert.equal(main.dataset.mockLearnerState, 'ready');
    assert.equal(pageResults(main).children[0].children[0].textContent, 'DEMO_USER_007');
    assert.deepEqual(window.location.searchParams.getAll('learner'), ['DEMO_USER_007', 'DEMO_USER_010']);
    assert.equal(window.location.searchParams.get('mockLearnerPage'), '1');
    assert.equal(window.location.searchParams.get('campaign'), 'demo');
    assert.equal(window.location.hash, '#learning');
    assert.deepEqual(discarded.filter(Boolean), [DEFAULT_BLOCKS.length + 1]);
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
    startPage(main);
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
    startPage(main);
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
    startPage(main);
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
    startPage(main);
    await controller.ready;
    assert.equal(main.dataset.mockLearnerState, 'error');
    window.location = new URL('http://localhost:3000/for-you?mockLearnerPage=1&learner=DEMO_USER_010&campaign=demo#learning');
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
    startPage(main);
    await controller.ready;
    assert.equal(main.dataset.mockLearnerState, 'error');
    assert.equal(pageResults(main).children.length, 0);
    assert.equal(findTag(main, 'h1'), undefined);
    assert.equal(retryButton(main).hidden, false);
  });

  test('missing, invalid, empty and malformed URL learners fail without requesting another profile', async () => {
    const ids = [null, '', ' ', 'DEMO_USER_000', 'DEMO_USER_011', 'DEMO_USER_999', 'DEMO_USER_04', '../mocks/learners.mock.json'];
    for (let index = 0; index < ids.length; index += 1) {
      const id = ids[index];
      window.location = new URL('http://localhost:3000/for-you?mockLearnerPage=1');
      if (id !== null) window.location.searchParams.set('learner', id);
      let requested = false;
      const main = document.createElement('main');
      // eslint-disable-next-line no-await-in-loop
      const controller = await initMockLearnerPage(main, {
        prepareAssets: async () => ({ decorate: async () => {} }),
        requestPage: async () => { requested = true; },
      });
      // eslint-disable-next-line no-await-in-loop
      startPage(main);
      // eslint-disable-next-line no-await-in-loop
      await controller.ready;
      assert.equal(requested, false);
      assert.equal(main.dataset.mockLearnerState, 'error');
      const alert = main.querySelectorAll('*').find((node) => node.attributes
        .some(({ name, value }) => name === 'role' && value === 'alert'));
      assert.equal(alert.textContent, 'Unknown or missing learner. Provide a valid learner ID in the URL.');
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
      window.location = new URL(`http://localhost:3000/for-you?mockLearnerPage=1&${query}`);
      const calls = [];
      const main = document.createElement('main');
      // eslint-disable-next-line no-await-in-loop
      const controller = await initMockLearnerPage(main, {
        prepareAssets: async () => ({ decorate: async () => {} }),
        requestPage: async (id) => { calls.push(id); return responseFor('cards', id); },
        parseSection: controlledSection,
      });
      // eslint-disable-next-line no-await-in-loop
      startPage(main);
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
    startPage(main);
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
    startPage(main);
    await controller.ready;
    assert.equal(heroAttempts, 1);
    assert.equal(optionalAttempts, 0);
    assert.equal(decorations, 0);
    assert.equal(main.dataset.mockLearnerState, 'error');
    assert.equal(pageResults(main).children.length, 0);
    assert.equal(findTag(main, 'h1'), undefined);
  });

  test('explicit empty optional plan permits only the supplied default blocks, never frontend insertion', () => {
    const response = responseFor();
    response.optionalPlan.blocks = [];
    response.layoutPlan.blocks = [...DEFAULT_BLOCKS];
    response.sections = response.sections.slice(0, DEFAULT_BLOCKS.length);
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
      'http://localhost:3000/for-you',
      'http://localhost:3000/for-you?learner=DEMO_USER_010',
      'http://localhost:3000/for-you?mockLearnerPage=1&mockForYou=1&learner=DEMO_USER_010',
      'https://example.test/for-you?mockLearnerPage=1&learner=DEMO_USER_010',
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

  test('the shell preserves four defaults plus five optional occurrences and repeats without injecting another Hero', async () => {
    const names = [...DEFAULT_BLOCKS, 'cards', 'columns', 'learning-stats', 'cards', 'columns'];
    const main = document.createElement('main');
    const controller = await initMockLearnerPage(main, {
      prepareAssets: async () => ({ decorate: async () => {} }),
      requestPage: async () => ({
        ...responseFor(),
        optionalPlan: { schemaVersion: 1, blocks: names.slice(DEFAULT_BLOCKS.length) },
        layoutPlan: { schemaVersion: 1, blocks: names },
        sections: names.map((block, planIndex) => ({ block, planIndex, html: `Source occurrence ${planIndex}` })),
      }),
      parseSection: controlledSection,
    });
    startPage(main);
    await controller.ready;
    assert.equal(main.dataset.mockLearnerState, 'ready');
    const renderedNames = pageSections(main)
      .map((section) => section.children[0].className);
    assert.deepEqual(renderedNames, names);
    assert.equal(pageSections(main).length, 9);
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
    assert.equal(calls.filter((call) => call.startsWith('css:')).length, 17);
    assert.equal(calls.filter((call) => call.startsWith('import:')).length, 15);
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
});

describePocSuite('mock-learning-parser.test.mjs', () => {
  const assert = pocModule0.default;
  const { test } = pocModule2;
  const { LEARNING_BLOCKS } = pocModule9;
  const { validateMockLearnerPage } = pocModule4;
  const { validateRawLearningBlock } = pocModule4;
  const { createDocument } = pocModule7;
  const { fixtureCell } = pocModule7;
  const { rawBlock } = pocModule7;
  const { course } = pocModule11;
  const { validRecords } = pocModule11;
  /* eslint-env node */

  function envelope(block, omitted = false) {
    return {
      schemaVersion: 4,
      demoOnly: true,
      source: 'synthetic-demo',
      defaultPlan: { schemaVersion: 1, blocks: [...DEFAULT_BLOCKS] },
      optionalPlan: { schemaVersion: 1, blocks: [block] },
      layoutPlan: { schemaVersion: 1, blocks: [...DEFAULT_BLOCKS, block] },
      sections: [
        ...DEFAULT_BLOCKS.map((name, planIndex) => ({
          planIndex, block: name, html: 'Controlled default section, not parsed in envelope-only tests',
        })),
        ...(omitted ? [] : [{ planIndex: DEFAULT_BLOCKS.length, block, html: `<div><div class="${block}"></div></div>` }]),
      ],
      omittedSections: omitted ? [{
        planIndex: DEFAULT_BLOCKS.length, block, status: 'empty', reason: 'no_started_courses',
      }] : [],
    };
  }

  LEARNING_BLOCKS.forEach((name) => {
    test(`${name}: renderable metadata and the real four-cell authoring structure validate`, () => {
      if (name === 'recommended-learning') {
        assert.throws(() => validateMockLearnerPage(envelope(name)));
      } else {
        assert.doesNotThrow(() => validateMockLearnerPage(envelope(name)));
      }
      assert.doesNotThrow(() => validateRawLearningBlock(rawBlock(name, validRecords(name)), name));
    });

    test(`${name}: malformed five-cell rows and event attributes are rejected before reconstruction`, () => {
      const extra = rawBlock(name, validRecords(name));
      extra.children[1].append(fixtureCell(extra.ownerDocument, 'Unexpected field'));
      assert.throws(() => validateRawLearningBlock(extra, name));
      const event = rawBlock(name, validRecords(name));
      event.children[0].children[0].setAttribute('onclick', 'Never executed test fixture');
      assert.throws(() => validateRawLearningBlock(event, name));
    });

    test(`${name}: wrong fact/metric identities and incorrect intro headings are rejected`, () => {
      const block = rawBlock(name, validRecords(name));
      if (name === 'learning-stats') block.children[1].children[0].textContent = 'inferred-skills';
      else block.children[1].children[1].querySelector('strong').textContent = 'Undocumented field:';
      assert.throws(() => validateRawLearningBlock(block, name));
      const heading = rawBlock(name, validRecords(name));
      heading.querySelector('h2').tagName = 'H1';
      assert.throws(() => validateRawLearningBlock(heading, name));
    });
  });

  test('version-4 composition preserves grammars with four defaults and at most five AI indexes', () => {
    const response = envelope('learning-stats');
    response.optionalPlan.blocks = Array(5).fill('learning-stats');
    response.layoutPlan.blocks = [...DEFAULT_BLOCKS, ...response.optionalPlan.blocks];
    response.sections = [
      ...response.sections.slice(0, DEFAULT_BLOCKS.length),
      ...Array.from({ length: 5 }, (_, index) => ({
        planIndex: index + DEFAULT_BLOCKS.length,
        block: 'learning-stats',
        html: '<div>Not parsed by envelope validation</div>',
      })),
    ];
    assert.doesNotThrow(() => validateMockLearnerPage(response));
    response.sections.push({ ...response.sections[0], planIndex: DEFAULT_BLOCKS.length + 5 });
    assert.throws(() => validateMockLearnerPage(response));
    assert.throws(() => validateMockLearnerPage(envelope('unknown-learning-block')));
    assert.throws(() => validateMockLearnerPage(envelope('header')));
  });

  test('new empty omissions require their exact block-specific reasons', () => {
    assert.doesNotThrow(() => validateMockLearnerPage(envelope('continue-learning', true)));
    assert.throws(() => validateMockLearnerPage(envelope('learning-stats', true)));
    const response = envelope('continue-learning', true);
    response.omittedSections[0].reason = 'made_up_empty_reason';
    assert.throws(() => validateMockLearnerPage(response));
  });

  ['#', '//external.test/course', 'https://external.test/course', 'data:text/html,test'].forEach((href) => {
    test(`supplied unsafe navigation is rejected (${href})`, () => {
      const block = rawBlock('recommended-learning', [{ ...course, action: { href, label: 'View supplied learning' } }]);
      assert.throws(() => validateRawLearningBlock(block, 'recommended-learning'));
    });
  });

  test('local supplied actions and images validate without expanding attributes or inventing sources', () => {
    const block = rawBlock('recommended-learning', [{
      ...course,
      action: { href: '/learning-blocks#preview-target', label: 'View supplied preview' },
      image: { src: '/icons/search.svg', alt: 'Existing local asset used only for the media contract test' },
    }]);
    assert.doesNotThrow(() => validateRawLearningBlock(block, 'recommended-learning'));
    block.querySelector('img').setAttribute('onerror', 'Never executed test fixture');
    assert.throws(() => validateRawLearningBlock(block, 'recommended-learning'));
  });

  test('external image destinations, duplicate facts and predecorated attributes fail closed', () => {
    const image = rawBlock('learning-spotlight', [{ ...course, image: { src: 'https://external.test/image.png', alt: 'Unapproved' } }]);
    assert.throws(() => validateRawLearningBlock(image, 'learning-spotlight'));
    const repeated = rawBlock('continue-learning', [course]);
    const p = repeated.ownerDocument.createElement('p');
    const label = repeated.ownerDocument.createElement('strong');
    label.textContent = 'State:';
    p.append(label, repeated.ownerDocument.createTextNode(' STARTED'));
    repeated.children[1].children[1].append(p);
    assert.throws(() => validateRawLearningBlock(repeated, 'continue-learning'));
    const decorated = rawBlock('continue-learning', [course]);
    decorated.dataset.blockStatus = 'loaded';
    assert.throws(() => validateRawLearningBlock(decorated, 'continue-learning'));
  });

  test('rich prerequisites allow explicit lists but never executable or unsupported elements', () => {
    const doc = createDocument();
    const list = doc.createElement('ul');
    const li = doc.createElement('li');
    li.textContent = 'Demo: DOM Events and Interface State';
    list.append(li);
    const block = rawBlock('learning-path', [{ ...course, kind: 'course', prerequisites: list }], doc);
    assert.doesNotThrow(() => validateRawLearningBlock(block, 'learning-path'));
    const script = doc.createElement('script');
    script.textContent = 'Never executed test fixture';
    li.append(script);
    assert.throws(() => validateRawLearningBlock(block, 'learning-path'));
  });
});

describePocSuite('mock-my-hub-shell.test.mjs', () => {
  const assert = pocModule0.default;
  const { test } = pocModule2;
  const createMockMyHubShell = pocModule24.default;
  const { createDocument } = pocModule7;
  /* eslint-env node */

  function environment() {
    const doc = createDocument();
    const { createElement } = doc;
    doc.createElement = (tag) => {
      const node = createElement(tag);
      node.style.setProperty = (name, value) => { node.style[name] = value; };
      return node;
    };
    let resize;
    let headerHeight = 72;
    const header = doc.createElement('header');
    header.getBoundingClientRect = () => ({ height: headerHeight });
    doc.body.append(header);
    const view = {
      location: new URL('http://localhost:3000/for-you?mockLearnerPage=1&learner=DEMO_USER_004&learner=DEMO_USER_010&keep=demo#learning'),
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
      resizeHeader(height) { headerHeight = height; resize(); },
    };
  }

  test('owned navigation has one real destination, static readable entries and no learner controls', () => {
    const { root, view, content } = environment();
    const links = root.querySelectorAll('a');
    assert.equal(links.length, 1);
    links.forEach((link) => {
      assert.equal(link.textContent, 'Your Learning');
      assert.equal(link.getAttribute('aria-current'), 'page');
      assert.equal(link.getAttribute('href'), view.location.href);
      assert.equal(link.querySelector('img').getAttribute('alt'), '');
      assert.equal(link.querySelector('img').getAttribute('aria-hidden'), 'true');
    });
    root.querySelectorAll('nav').forEach((nav) => {
      assert.equal(nav.getAttribute('aria-label'), 'Your Learning navigation');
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

  test('shell has no custom navigation/theme bar, drawer or saved theme override', () => {
    const {
      doc, root, view, content,
    } = environment();
    assert.equal(content.children.length, 0);
    assert.equal(root.querySelectorAll('button,dialog').length, 0);
    assert.equal(root.querySelector('.mock-my-hub-navigation-band'), null);
    Object.defineProperty(view, 'localStorage', {
      get() { throw new Error('Theme must not access saved preferences'); },
    });
    const second = createMockMyHubShell(doc, view);
    assert.equal(second.root.hasAttribute('data-learning-theme'), false);
  });

  test('sidebar greeting follows supplied learner text and resets without retaining the previous learner', () => {
    const { root, setGreeting } = environment();
    setGreeting('Welcome, Data Scientist');
    root.querySelectorAll('.mock-my-hub-greeting').forEach((node) => {
      assert.equal(node.textContent, 'Welcome, Data Scientist');
    });
    assert.deepEqual(root.querySelectorAll('.mock-my-hub-avatar').map((node) => node.textContent), ['D']);
    setGreeting('Welcome, Business');
    assert.deepEqual(root.querySelectorAll('.mock-my-hub-avatar').map((node) => node.textContent), ['B']);
    setGreeting();
    root.querySelectorAll('.mock-my-hub-greeting').forEach((node) => {
      assert.equal(node.textContent, 'Your Learning');
    });
    assert.doesNotMatch(root.textContent, /Data Scientist|Welcome, Business|Premium Member/);
    assert.equal(root.querySelectorAll('a').length, 1);
  });

  test('My Hub links retain the complete current URL without normalizing or changing learner parameters', () => {
    const { root, view } = environment();
    view.location = new URL('http://localhost:3000/for-you?keep=second&mockLearnerPage=1&learner=DEMO_USER_009&learner=DEMO_USER_001#preserved');
    const { href } = view.location;
    root.querySelectorAll('a').forEach((link) => {
      link.dispatch('click');
      assert.equal(link.getAttribute('href'), href);
    });
    assert.equal(view.location.href, href);
    assert.deepEqual(view.location.searchParams.getAll('learner'), ['DEMO_USER_009', 'DEMO_USER_001']);
  });

  test('shell-local header offset tracks actual header size without hardcoded sidebar position', () => {
    const {
      doc, root, view, resizeHeader,
    } = environment();
    assert.equal(root.style['--mock-my-hub-header-offset'], '72px');
    resizeHeader(108);
    assert.equal(root.style['--mock-my-hub-header-offset'], '108px');
    const second = createMockMyHubShell(doc, view);
    doc.body.append(second.root);
    [root, second.root].forEach((shell) => {
      assert.equal(shell.querySelector('aside').getAttribute('style'), null);
    });
  });
});

describePocSuite('personalized-hero.test.mjs', () => {
  const assert = pocModule0.default;
  const { afterEach } = pocModule2;
  const { mock } = pocModule2;
  const { test } = pocModule2;
  const decorate = pocModule25.default;
  const { PERSONALIZED_HERO } = pocModule12;
  const { HERO_META_LABELS } = pocModule12;
  const { HERO_COHORT_LABELS } = pocModule12;
  const { HERO_FACT_LABELS } = pocModule12;
  const { readPersonalizedHero } = pocModule12;
  const { verifyPersonalizedHero } = pocModule12;
  const { validateRawPersonalizedHero } = pocModule4;
  const { createDocument } = pocModule7;
  const { fixtureCell } = pocModule7;
  const { snapshot } = pocModule7;
  /* eslint-env node */

  const developer = [
    {
      id: 'course:17048545',
      kind: 'course',
      loId: 'course:17048545',
      title: 'VILT A1 - Build Content Fragments',
      state: 'STARTED',
      progressPercent: 40,
    },
    {
      id: 'course:demo-v2-web-react-components',
      kind: 'course',
      loId: 'course:demo-v2-web-react-components',
      title: 'Demo: React Component Composition',
      state: 'STARTED',
      progressPercent: 45,
      category: 'Technology',
      durationMinutes: 90,
    },
    {
      id: 'learningProgram:demo-v2-web',
      kind: 'learningProgram',
      loId: 'learningProgram:demo-v2-web',
      title: 'Demo Program: JavaScript and React Interface Engineering',
      state: 'STARTED',
      progressPercent: 57.5,
    },
  ];
  const additional = [
    {
      id: 'course:demo-v2-marketo-journeys-marketo-campaigns',
      kind: 'course',
      loId: 'course:demo-v2-marketo-journeys-marketo-campaigns',
      title: 'Demo: Campaign Logic and Quality Review',
      state: 'STARTED',
      progressPercent: 65,
    },
    {
      id: 'course:demo-v2-business-analytics-excel-formulas',
      kind: 'course',
      loId: 'course:demo-v2-business-analytics-excel-formulas',
      title: 'Demo: Excel Formulas and Error Checking',
      state: 'STARTED',
      progressPercent: 30,
    },
    {
      id: 'course:demo-v2-sql-engineering-sql-select',
      kind: 'course',
      loId: 'course:demo-v2-sql-engineering-sql-select',
      title: 'Demo: SQL Filtering and Null Semantics',
      state: 'STARTED',
      progressPercent: 55,
    },
  ];

  const cohort = {
    learnerId: 'DEMO_USER_001',
    id: '168937',
    title: 'Frontend Development Practice Cohort',
    status: 'ON_TRACK',
    progressPercent: 40,
    weekProgress: [100, 40, 0, 0, 0, 0, 0],
    source: 'synthetic-demo',
  };

  afterEach(() => mock.restoreAll());

  function environment() {
    const doc = createDocument();
    const create = doc.createElement;
    doc.createElement = (tag) => {
      const node = create(tag);
      node.style.setProperty = (name, value) => { node.style[name] = String(value); };
      return node;
    };
    return { doc };
  }

  function facts(doc, values, fieldLabels) {
    const cell = doc.createElement('div');
    Object.entries(fieldLabels).forEach(([field, label]) => {
      if (!Object.hasOwn(values, field)) return;
      const p = doc.createElement('p');
      const strong = doc.createElement('strong');
      strong.textContent = `${label}:`;
      p.append(strong);
      if (values[field] !== null) p.append(doc.createTextNode(` ${values[field]}`));
      cell.append(p);
    });
    return cell;
  }

  function rawHero(items = developer, {
    doc = environment().doc, cohort: suppliedCohort = null,
    status = items.length || suppliedCohort ? 'ready' : 'empty',
    heading = 'Welcome, Developer', description = items.length ? null : 'No current learning cards are available.',
  } = {}) {
    const block = doc.createElement('div');
    block.className = PERSONALIZED_HERO;
    const intro = doc.createElement('div');
    const text = doc.createElement('div');
    const h1 = doc.createElement('h1');
    h1.textContent = heading;
    text.append(h1);
    if (description !== null) {
      const p = doc.createElement('p');
      p.textContent = description;
      text.append(p);
    }
    const metadata = { schemaVersion: suppliedCohort ? 2 : 1, status };
    if (suppliedCohort) {
      Object.keys(HERO_COHORT_LABELS).forEach((field) => {
        metadata[`cohort${field[0].toUpperCase()}${field.slice(1)}`] = suppliedCohort[field];
      });
    }
    intro.append(text, facts(doc, metadata, HERO_META_LABELS));
    block.append(intro);
    items.forEach((item) => {
      const row = doc.createElement('div');
      const content = doc.createElement('div');
      const h3 = doc.createElement('h3');
      h3.textContent = item.title;
      content.append(h3);
      if (Object.hasOwn(item, 'description')) {
        const p = doc.createElement('p');
        p.textContent = item.description;
        content.append(p);
      }
      const actions = doc.createElement('div');
      ['action', 'secondaryAction'].forEach((field) => {
        if (item[field]) actions.append(...fixtureCell(doc, item[field]).childNodes);
      });
      const media = fixtureCell(doc, item.image);
      row.append(content, facts(doc, item, HERO_FACT_LABELS), media, actions);
      block.append(row);
    });
    doc.body.append(block);
    return block;
  }

  function visible(block) {
    return block.querySelector('.personalized-hero-cards').children
      .filter((node) => !node.hidden && node.querySelector('[data-hero-item-id]'))
      .map((node) => node.querySelector('[data-hero-item-id]').dataset.heroItemId);
  }

  test('Hero raw schema and four-cell rows validate without weakening the legacy H2 contracts', () => {
    const block = rawHero();
    assert.doesNotThrow(() => validateRawPersonalizedHero(block));
    const ids = readPersonalizedHero(block).items.map((item) => item.id);
    assert.deepEqual(ids, developer.map((item) => item.id));
    block.querySelector('h1').tagName = 'H2';
    assert.throws(() => validateRawPersonalizedHero(block));
  });

  test('static Hero exposes every supplied card in source order without carousel controls or hidden pages', () => {
    const block = rawHero();
    decorate(block);
    assert.equal(verifyPersonalizedHero(block), true);
    assert.equal(block.querySelectorAll('h1').length, 1);
    assert.equal(block.querySelectorAll('h2').length, 0);
    assert.deepEqual(visible(block), developer.map((item) => item.id));
    assert.deepEqual(block.querySelectorAll('progress').map((node) => node.getAttribute('value')), ['40', '45', '57.5']);
    assert.equal(block.getAttribute('aria-roledescription'), null);
    assert.equal(block.querySelectorAll('button, [hidden]').length, 0);
    assert.equal(block.querySelector('.personalized-hero-controls'), null);
    assert.equal(block.querySelector('.personalized-hero-pagination'), null);
    assert.deepEqual(block.querySelectorAll('[data-hero-item-id]').map((node) => node.dataset.heroKind), ['course', 'course', 'learningProgram']);
  });

  test('compact progress cards retain exact accessible values and the snapshot counts only supplied highlights', () => {
    const block = rawHero([
      developer[0],
      { ...developer[2], state: 'ENROLLED', progressPercent: 0 },
      { ...developer[1], progressPercent: 17.125 },
    ]);
    decorate(block);
    assert.deepEqual(block.querySelectorAll('progress').map((node) => node.getAttribute('value')), ['40', '0', '17.125']);
    assert.deepEqual(block.querySelectorAll('progress').map((node) => node.getAttribute('aria-valuetext')), ['40% complete', '0% complete', '17.125% complete']);
    const summary = block.querySelector('.personalized-hero-summary');
    assert.equal(summary.querySelector('.personalized-hero-total').textContent, '3');
    assert.deepEqual(summary.querySelectorAll('dt').map((node) => node.textContent), ['In progress', 'Not started']);
    assert.deepEqual(summary.querySelectorAll('dd').map((node) => node.textContent), ['2', '1']);
    assert.match(summary.textContent, /not your complete learning history/);
    assert.doesNotMatch(block.textContent, /Weeks completed|On track|Goal progress|Advanced proficiency/);
  });

  test('different learner payloads retain only their own personalized cards and greeting', () => {
    const first = rawHero();
    const second = rawHero([additional[0]], { heading: 'Welcome, Marketing Specialist' });
    const empty = rawHero([], { heading: 'Welcome, Business' });
    [first, second, empty].forEach((block) => decorate(block));
    assert.deepEqual(visible(first), developer.map((item) => item.id));
    assert.deepEqual(visible(second), [additional[0].id]);
    assert.equal(second.querySelector('h1').textContent, 'Welcome, Marketing Specialist');
    assert.equal(empty.querySelector('h1').textContent, 'Welcome, Business');
    assert.equal(empty.querySelectorAll('article').length, 0);
    assert.equal(verifyPersonalizedHero(empty), true);
  });

  test('larger personalized histories render every original card without clones or a cap', () => {
    const records = [...developer, ...additional];
    const block = rawHero(records, {
      description: 'Controlled contract fixture across existing sources, not a learner composition.',
    });
    decorate(block);
    assert.deepEqual(visible(block), records.map((item) => item.id));
    assert.equal(block.querySelectorAll('[data-hero-item-id]').length, records.length);
    assert.equal(verifyPersonalizedHero(block), true);
  });

  test('compact cards retain supplied descriptions and metadata in a native disclosure', () => {
    const block = rawHero([{ ...developer[1], description: 'Supplied React course description.' }]);
    decorate(block);
    const details = block.querySelector('details');
    assert.equal(details.querySelector('summary').textContent, 'Learning details');
    assert.equal(details.querySelector('.learning-description').textContent, 'Supplied React course description.');
    assert.match(details.textContent, /Technology/);
    assert.match(details.textContent, /90 min/);
  });

  test('cohort and week cards supplement, rather than replace, source learner cards', () => {
    const block = rawHero(developer, { cohort });
    assert.doesNotThrow(() => validateRawPersonalizedHero(block));
    decorate(block);
    assert.equal(verifyPersonalizedHero(block), true);
    assert.equal(block.querySelector('.personalized-hero-eyebrow').textContent, 'Your learning');
    assert.equal(block.querySelector('h1').textContent, 'Welcome, Developer');
    assert.equal(block.querySelectorAll('h2').length, 0);
    assert.deepEqual(visible(block), developer.map((item) => item.id));
    const status = block.querySelector('[data-hero-cohort-card="status"]');
    assert.match(status.textContent, /On track/);
    assert.doesNotMatch(status.textContent, /simulated|synthetic|demo/i);
    assert.equal(status.querySelector('a').getAttribute('href'), '/cohort/168937');
    assert.equal(status.querySelector('progress').getAttribute('value'), '40');
    const weeks = block.querySelector('[data-hero-cohort-card="weeks"]');
    assert.equal(weeks.querySelector('.personalized-hero-weeks-count').textContent, '1/7');
    assert.equal(weeks.querySelectorAll('[role="img"]').length, 7);
    assert.equal(weeks.querySelectorAll('[role="img"]')[1].getAttribute('aria-label'), 'Week 2: 40% complete');
    block.querySelectorAll('[data-hero-cohort-card]')[1].remove();
    assert.equal(verifyPersonalizedHero(block), false);
  });

  test('a valid cohort-only Hero retains both cards without fabricating course activity', () => {
    const block = rawHero([], { cohort });
    decorate(block);
    assert.equal(verifyPersonalizedHero(block), true);
    assert.equal(block.querySelectorAll('[data-hero-item-id]').length, 0);
    assert.equal(block.querySelectorAll('[data-hero-cohort-card]').length, 2);
  });

  [
    { status: 'NOT_STARTED', progressPercent: 0, completed: 0 },
    { status: 'COMPLETED', progressPercent: 100, completed: 7 },
  ].forEach(({ status, progressPercent, completed }) => {
    test(`renders explicitly ${status} weekly evidence without inferring completion`, () => {
      const block = rawHero([], {
        cohort: {
          ...cohort, status, progressPercent, weekProgress: Array(7).fill(progressPercent),
        },
      });
      decorate(block);
      assert.equal(verifyPersonalizedHero(block), true);
      assert.equal(block.querySelector('.personalized-hero-weeks-count').textContent, `${completed}/7`);
      assert.equal(block.querySelector('progress').getAttribute('value'), String(progressPercent));
    });
  });

  test('schema 2 rejects incomplete or version-mismatched cohort metadata', () => {
    const incomplete = rawHero(developer, { cohort });
    incomplete.children[0].children[1].children.at(-1).remove();
    assert.throws(() => validateRawPersonalizedHero(incomplete));
    const mismatch = rawHero(developer, { cohort });
    mismatch.children[0].children[1].children[0].childNodes[1].textContent = ' 1';
    assert.throws(() => validateRawPersonalizedHero(mismatch));
  });

  [
    { source: 'live-alm' }, { weekProgress: [100, 'Infinity'] },
    { weekProgress: [100, -1] }, { weekProgress: [100, 101] },
    { status: 'NOT_STARTED' }, { status: 'COMPLETED' }, { id: 'unknown' },
  ].forEach((invalid) => {
    test(`rejects invalid synthetic cohort evidence ${JSON.stringify(invalid)}`, () => {
      assert.throws(() => validateRawPersonalizedHero(rawHero(developer, {
        cohort: { ...cohort, ...invalid },
      })));
    });
  });

  test('one-card and valid zero-card regions never create fake cards or carousel controls', () => {
    const one = rawHero(developer.slice(0, 1));
    decorate(one);
    assert.equal(one.querySelector('.personalized-hero-controls'), null);
    assert.equal(one.querySelectorAll('[data-hero-item-id]').length, 1);
    ['empty', 'unavailable'].forEach((status) => {
      const block = rawHero([], { status, description: 'Explicit controlled source state.' });
      decorate(block);
      assert.equal(verifyPersonalizedHero(block), true);
      assert.equal(block.hidden, false);
      assert.equal(block.querySelectorAll('h1').length, 1);
      assert.equal(block.querySelectorAll('[data-hero-item-id], button, img, a, progress').length, 0);
      assert.match(block.textContent, /Explicit controlled source state/);
    });
  });

  test('explicit awards show their source/date/nonofficial notice without fabricated progress or credentials', () => {
    const block = rawHero([{
      id: 'achievement:DEMO_USER_007:agile-sequence',
      kind: 'achievement',
      loId: 'learningProgram:demo-v2-agile-scrum',
      title: 'Demo award: Agile team foundations',
      type: 'PROGRAM_COMPLETION',
      relatedLearning: 'Demo Program: Agile and Scrum Team Foundations',
      state: 'COMPLETED',
      awardedAt: '2026-09-15T16:00:00.000Z',
      provenance: 'synthetic-demo',
    }]);
    decorate(block);
    assert.equal(verifyPersonalizedHero(block), true);
    assert.equal(block.querySelectorAll('progress, a, img').length, 0);
    assert.equal(block.querySelectorAll('.personalized-hero-progress-ring').length, 0);
    assert.equal(block.querySelector('time').getAttribute('datetime'), '2026-09-15T16:00:00.000Z');
    assert.doesNotMatch(block.textContent, /official qualification/i);
    const summary = block.querySelector('.personalized-hero-summary');
    assert.match(summary.textContent, /Earned awards shown/);
    assert.deepEqual(summary.querySelectorAll('dt').map((node) => node.textContent), ['Earned awards']);
    assert.deepEqual(summary.querySelectorAll('dd').map((node) => node.textContent), ['1']);
  });

  [null, 'Infinity', -1, 0, 100].forEach((progressPercent) => {
    test(`active Hero rejects unavailable/invalid progress ${progressPercent} rather than filling zero`, () => {
      const block = rawHero([{ ...developer[0], progressPercent }]);
      assert.throws(() => validateRawPersonalizedHero(block));
      const warning = mock.method(console, 'warn', () => undefined);
      decorate(block);
      assert.equal(block.dataset.learningState, 'invalid');
      assert.equal(block.querySelectorAll('[role="alert"]').length, 1);
      assert.ok(warning.mock.calls.length);
    });
  });

  test('Hero rejects duplicate source IDs, extra cells, unsafe attributes and contradictory zero-card status', () => {
    assert.throws(() => validateRawPersonalizedHero(rawHero([developer[0], developer[0]])));
    assert.throws(() => validateRawPersonalizedHero(rawHero([], { status: 'ready' })));
    assert.throws(() => validateRawPersonalizedHero(rawHero(developer, { status: 'empty' })));
    const extra = rawHero();
    extra.children[1].append(fixtureCell(extra.ownerDocument, 'Unexpected fifth field'));
    assert.throws(() => validateRawPersonalizedHero(extra));
    const unsafe = rawHero();
    unsafe.querySelector('h1').setAttribute('onclick', 'Never executed controlled input');
    assert.throws(() => validateRawPersonalizedHero(unsafe));
  });

  [
    '#', '//external.test/course', 'https://external.test/course',
    ' /learning-blocks#preview-target', 'learning-blocks#preview-target',
    'http://localhost:3000/learning-blocks#preview-target',
    // eslint-disable-next-line no-script-url -- Deliberately invalid contract test input.
    'javascript:controlled',
  ].forEach((href) => {
    test(`Hero rejects unsafe/unsupplied navigation ${href}`, () => {
      assert.throws(() => validateRawPersonalizedHero(rawHero([{
        ...developer[0], action: { href, label: 'Controlled action' },
      }])));
    });
  });

  test('optional media/actions are supplied only, failed media warns/removes itself and plain content is not a tab stop', () => {
    const warning = mock.method(console, 'warn', () => undefined);
    const block = rawHero([{
      ...developer[0],
      image: { src: '/icons/search.svg', alt: 'Existing local asset for a controlled media test only' },
      action: { href: '/learning-blocks#preview-target', label: 'Open controlled preview' },
      secondaryAction: { href: '#details', label: 'Read controlled detail' },
    }]);
    assert.doesNotThrow(() => validateRawPersonalizedHero(block));
    decorate(block);
    assert.equal(block.querySelectorAll('a').length, 2);
    assert.equal(block.querySelector('article').getAttribute('tabindex'), null);
    block.querySelector('img').dispatch('error');
    assert.equal(block.querySelectorAll('img, figure').length, 0);
    assert.equal(block.dataset.learningState, 'ready');
    assert.ok(warning.mock.calls.length);
    const plain = rawHero(developer.slice(0, 1));
    decorate(plain);
    assert.equal(plain.querySelectorAll('img, a').length, 0);
  });

  test('Hero actions from an inert template validate and clone against the supplied active document', () => {
    const active = environment().doc;
    const inert = environment().doc;
    inert.baseURI = 'about:blank';
    const block = rawHero([{
      ...developer[0],
      image: { src: '/icons/search.svg', alt: 'Controlled inert-template media' },
      action: { href: '/learning-blocks#preview-target', label: 'Controlled preview action' },
    }], { doc: inert });
    assert.doesNotThrow(() => readPersonalizedHero(block, active));
    assert.doesNotThrow(() => validateRawPersonalizedHero(block, active));
  });

  test('same-node static Hero decoration is idempotent', () => {
    const block = rawHero();
    decorate(block);
    const first = snapshot(block);
    decorate(block);
    assert.deepEqual(snapshot(block), first);
  });
});

describePocSuite('pl-hub.test.mjs', () => {
  const assert = pocModule0.default;
  const { afterEach } = pocModule2;
  const { beforeEach } = pocModule2;
  const { mock } = pocModule2;
  const { test } = pocModule2;
  const loadPlan = pocModule26.default;
  const { SAFE_DEFAULT_PLAN } = pocModule26;
  const initPlHub = pocModule27.default;
  const { almFetch } = pocModule28;
  const { clearAlmCache } = pocModule28;
  const { inProgressItems } = pocModule28;
  const decorateToday = pocModule29.default;
  const decoratePriorities = pocModule30.default;
  const decorateRecommended = pocModule31.default;
  const decorateCohort = pocModule32.default;
  /* eslint-env node */
  /* eslint no-underscore-dangle: ["error", { "allow": ["__plHub"] }] */

  const originalWindow = globalThis.window;
  const originalFetch = globalThis.fetch;
  const ids = SAFE_DEFAULT_PLAN.layout.blocks.map(({ id }) => id);
  let requestCount;

  function fakeHub() {
    const blocks = new Map(ids.map((id) => [`.${id}`, {
      hidden: false, style: {}, dataset: {},
    }]));
    const hub = {
      hidden: false, dataset: {}, querySelector: (selector) => blocks.get(selector),
    };
    return { hub, blocks, root: { querySelector: () => hub } };
  }

  beforeEach(() => {
    globalThis.window = { location: { search: '' }, hlx: {} };
    clearAlmCache();
    requestCount = 0;
    globalThis.fetch = () => {
      requestCount += 1;
      throw new Error('No network requests are expected while the backend is disabled');
    };
    mock.method(console, 'warn', () => undefined);
  });

  afterEach(() => {
    mock.restoreAll();
    globalThis.fetch = originalFetch;
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
    clearAlmCache();
  });

  test('default and legacy demo URLs never load fixture data or call the backend', async () => {
    window.location.search = '?plmock=prepare&ao1mock=continue';
    assert.deepEqual(await loadPlan(), SAFE_DEFAULT_PLAN);
    assert.equal(requestCount, 0);

    const { hub, root, blocks } = fakeHub();
    await initPlHub(root);
    assert.equal(hub.hidden, false);
    assert.equal(hub.dataset.ready, 'true');
    assert.ok(ids.every((id) => blocks.get(`.${id}`).hidden));
    assert.equal(requestCount, 0);
    assert.equal(window.adobeIMS, undefined);
  });

  test('backend content is unavailable, so blocks self-hide without breaking My Hub', async () => {
    window.__plHub = { decisions: {} };
    const blocks = [{}, {}, {}, {}];
    await decorateToday(blocks[0]);
    await decoratePriorities(blocks[1]);
    await decorateCohort(blocks[2]);
    await decorateRecommended(blocks[3]);

    assert.ok(blocks.every((block) => block.hidden && block.innerHTML === ''));
    await assert.rejects(almFetch('/learningObjects'), /content endpoint is unavailable/);
    assert.equal(requestCount, 0);
  });

  test('deterministic continuation ordering prefers courses nearer completion', () => {
    const items = [
      { loId: 'course:low', state: 'STARTED', progressPercent: 20 },
      { loId: 'course:high', state: 'STARTED', progressPercent: 80 },
      { loId: 'course:done', state: 'COMPLETED', progressPercent: 100 },
    ];
    assert.deepEqual(inProgressItems(items).map(({ loId }) => loId), [
      'course:high', 'course:low',
    ]);
  });
});

describePocSuite('detail-pages.test.mjs', () => {
  const { test } = pocModule2;
  const assert = pocModule0.default;
  const { createDocument } = pocModule7;
  const { createPageContextManager } = pocModule33;
  const {
    detailRoute, fetchDetail, loadDetailBlock, mountDetailRoute, BANNER,
  } = pocModule34;
  const cohortModule = pocModule35;
  const courseModule = pocModule36;
  const time = Date.now();
  const learner = 'DEMO_USER_001';

  const cohortPayload = (prerequisites = []) => ({
    schemaVersion: 1,
    demoOnly: true,
    source: 'synthetic-demo',
    entityType: 'cohort',
    cohort: {
      id: '168935',
      title: 'Leadership Cohort',
      shortDescription: 'Short.',
      description: 'Long.',
      purpose: 'Purpose.',
      audience: 'Audience.',
      expectations: ['Attend'],
      category: 'Content',
      status: 'COMPLETED',
      startDate: '2026-03-02',
      endDate: '2026-04-10',
      duration: { value: 6, unit: 'weeks' },
      deliveryFormat: 'Virtual',
      learningObjectives: ['Objective'],
      skills: ['Skill'],
      topics: ['Topic'],
      prerequisites,
      programId: null,
      courseIds: ['270001'],
      schedule: [{ weeks: 'Weeks 1-3', courseId: '270001', focus: 'Practice' }],
    },
    program: null,
    courses: [{
      id: '270001', title: 'Course One', shortDescription: 'C.', duration: { value: 60, unit: 'minutes' }, difficultyLevel: 'Beginner',
    }],
  });
  const coursePayload = () => ({
    schemaVersion: 1,
    demoOnly: true,
    source: 'synthetic-demo',
    entityType: 'course',
    course: {
      id: '270001',
      title: 'Course One',
      shortDescription: 'C.',
      description: 'Long.',
      audience: 'Audience.',
      category: 'Content',
      difficultyLevel: 'Beginner',
      duration: { value: 60, unit: 'minutes' },
      deliveryFormat: 'Virtual',
      learningObjectives: ['Objective'],
      skills: ['Skill'],
      topics: ['Topic'],
      modules: [{
        id: 'module-1', title: 'Module', description: 'M.', topics: ['T'],
      }],
    },
    prerequisites: [],
    cohorts: [{
      id: '168935', title: 'Leadership Cohort', shortDescription: 'S.', status: 'COMPLETED', startDate: '2026-03-02',
    }],
  });
  const respond = (status, body) => async () => ({
    ok: status < 400, status, json: async () => body,
  });
  function store() {
    const data = new Map();
    return {
      data,
      getItem: (key) => data.get(key) || null,
      setItem: (key, value) => data.set(key, value),
      removeItem: (key) => data.delete(key),
    };
  }
  const tracker = () => {
    const manager = createPageContextManager({ storage: () => store(), now: () => time });
    manager.selectLearner(learner);
    return manager;
  };
  const texts = (node, selector) => node.querySelectorAll(selector).map((item) => item.textContent);

  test('parses only six-digit cohort and course routes', () => {
    for (let i = 0; i < 10; i += 1) {
      assert.deepEqual(detailRoute(`/cohort/${168935 + i}`), { type: 'cohort', id: String(168935 + i) });
      assert.deepEqual(detailRoute(`/course/${270001 + i}`), { type: 'course', id: String(270001 + i) });
    }
    ['/cohort/1689', '/cohort/168935/', '/cohort/abc123', '/program/168935', '/cohort/168935?x=1', undefined]
      .forEach((path) => assert.equal(detailRoute(path), null));
  });

  test('fetchDetail maps 404, errors, network failure and mismatched payloads', async () => {
    assert.equal((await fetchDetail('cohort', '168935', { fetchImpl: respond(404, {}) })).status, 'not-found');
    assert.equal((await fetchDetail('cohort', '168935', { fetchImpl: respond(500, {}) })).status, 'error');
    assert.equal((await fetchDetail('cohort', '168935', { fetchImpl: async () => { throw new Error('x'); } })).status, 'error');
    assert.equal((await fetchDetail('course', '270001', { fetchImpl: respond(200, cohortPayload()) })).status, 'error');
    assert.equal((await fetchDetail('cohort', '168936', { fetchImpl: respond(200, cohortPayload()) })).status, 'error');
    const calls = [];
    const ok = await fetchDetail('cohort', '168935', { fetchImpl: async (url) => { calls.push(url); return respond(200, cohortPayload())(); } });
    assert.equal(ok.status, 'ok');
    assert.deepEqual(calls, ['http://127.0.0.1:9081/api/mock/cohorts/168935']);
  });

  test('renders cohort and course templates with links and the shared banner', async () => {
    const doc = createDocument();
    const cohortBlock = doc.createElement('div');
    await loadDetailBlock(cohortBlock, 'cohort', cohortModule.renderCohort, {
      doc, pathname: '/cohort/168935', fetchImpl: respond(200, cohortPayload()), manager: tracker(),
    });
    assert.deepEqual(texts(cohortBlock, 'h1'), ['Leadership Cohort']);
    assert.doesNotMatch(cohortBlock.textContent, /synthetic|fictional|simulated|demo/i);
    assert.ok(cohortBlock.textContent.includes('No prerequisites required.'));
    assert.ok(cohortBlock.textContent.includes('Not part of a learning program'));
    assert.deepEqual(cohortBlock.querySelectorAll('a').map((a) => a.getAttribute('href')), ['/', '/course/270001', '/course/270001']);
    const courseBlock = doc.createElement('div');
    await loadDetailBlock(courseBlock, 'course', courseModule.renderCourse, {
      doc, pathname: '/course/270001', fetchImpl: respond(200, coursePayload()), manager: tracker(),
    });
    assert.doesNotMatch(courseBlock.textContent, /synthetic|fictional|simulated|demo/i);
    assert.ok(courseBlock.querySelectorAll('a').some((a) => a.getAttribute('href') === '/cohort/168935'));
    [cohortBlock, courseBlock].forEach((block) => {
      const [aside] = block.querySelectorAll('aside');
      assert.deepEqual(texts(aside, 'h2'), [BANNER.heading]);
      assert.deepEqual(texts(aside, 'p'), [BANNER.description]);
      assert.equal(aside.querySelectorAll('button, a').length, 0);
    });
  });

  test('shows loading, not-found and error states without rendering details', async () => {
    const doc = createDocument();
    const block = doc.createElement('div');
    let release;
    const pending = loadDetailBlock(block, 'cohort', cohortModule.renderCohort, {
      doc,
      pathname: '/cohort/168935',
      manager: tracker(),
      fetchImpl: () => new Promise((resolve) => { release = resolve; }),
    });
    assert.ok(block.textContent.includes('Loading cohort details'));
    release({ ok: false, status: 500, json: async () => ({}) });
    assert.equal(await pending, 'error');
    assert.ok(block.textContent.includes('could not be loaded'));
    assert.equal(block.querySelectorAll('h1').length, 0);
    assert.equal(await loadDetailBlock(block, 'cohort', cohortModule.renderCohort, {
      doc, pathname: '/cohort/999999', fetchImpl: respond(404, {}), manager: tracker(),
    }), 'not-found');
    assert.ok(block.textContent.includes('could not be found'));
    assert.equal(await loadDetailBlock(block, 'course', courseModule.renderCourse, {
      doc, pathname: '/cohort/168935', fetchImpl: respond(200, {}), manager: tracker(),
    }), 'not-found');
  });

  test('mounts one reusable template block into the 404 shell', () => {
    const doc = createDocument();
    const main = doc.createElement('main');
    main.className = 'error';
    main.append(doc.createElement('svg'));
    assert.equal(mountDetailRoute(main, '/course/270003', doc), true);
    assert.equal(main.classList.contains('error'), false);
    assert.equal(main.querySelectorAll('.course-detail').length, 1);
    assert.equal(main.querySelectorAll('svg').length, 0);
    assert.equal(mountDetailRoute(main, '/unknown', doc), false);
  });

  test('records detail visits as unavailable, enriches in place, and discards unknown IDs', () => {
    const store1 = store();
    const manager = createPageContextManager({ storage: () => store1, now: () => time });
    manager.selectLearner(learner);
    manager.recordPage('/cohort/168935', 'ignored heading');
    let [page] = manager.getHistory(learner).pages;
    assert.deepEqual(Object.keys(page), ['path', 'pageType', 'entityType', 'entityId', 'detailsStatus', 'visitedAt', 'source']);
    assert.equal(page.detailsStatus, 'unavailable');
    manager.enrichPage('/cohort/168935', 'Leadership Cohort');
    manager.recordPage('/cohort/168935');
    const { pages } = manager.getHistory(learner);
    assert.equal(pages.length, 1);
    [page] = pages;
    assert.equal(page.detailsStatus, 'available');
    assert.equal(page.title, 'Leadership Cohort');
    manager.recordPage('/course/999999');
    manager.discardPage('/course/999999');
    assert.deepEqual(manager.getHistory(learner).pages.map((item) => item.path), ['/cohort/168935']);
    manager.enrichPage('/course/270001', 'Course One');
    assert.equal(manager.getHistory(learner).pages.length, 1);
  });

  test('keeps five detail visits per learner and isolates learners', () => {
    const manager = createPageContextManager({ storage: () => store(), now: () => time });
    manager.selectLearner(learner);
    ['/cohort/168935', '/course/270001', '/cohort/168936', '/course/270002', '/cohort/168937', '/course/270003']
      .forEach((path) => manager.recordPage(path));
    assert.deepEqual(manager.getHistory(learner).pages.map((item) => item.path), [
      '/course/270001', '/cohort/168936', '/course/270002', '/cohort/168937', '/course/270003',
    ]);
    manager.selectLearner('DEMO_USER_002');
    assert.deepEqual(manager.getHistory('DEMO_USER_002').pages, []);
    assert.deepEqual(manager.getHistory(learner).pages, []);
  });

  test('rejects forged stored detail entries on restore', () => {
    const shared = store();
    const manager = createPageContextManager({ storage: () => shared, now: () => time });
    manager.selectLearner(learner);
    manager.recordPage('/cohort/168935');
    const stored = JSON.parse(shared.getItem('exl-academy:page-context:v1'));
    stored.histories[learner][0].summary = 'injected';
    shared.setItem('exl-academy:page-context:v1', JSON.stringify(stored));
    const restored = createPageContextManager({ storage: () => shared, now: () => time });
    assert.deepEqual(restored.getHistory(learner).pages, []);
  });
});

describePocSuite('api-config.test.mjs', () => {
  const { test } = pocModule2;
  const assert = pocModule0.default;
  const { resolveApiOrigin, parseApiOrigin, ApiConfigError } = pocModule37;
  const doc = (content) => ({
    querySelector: (selector) => (selector === 'meta[name="exl-api-origin"]' && content !== undefined
      ? { getAttribute: () => content } : null),
  });

  test('local hosts keep the existing local backend and ignore configured origins', () => {
    ['localhost', '127.0.0.1'].forEach((hostname) => {
      assert.equal(resolveApiOrigin({ location: { hostname }, doc: doc('https://api.example.com') }), 'http://127.0.0.1:9081');
    });
  });

  test('deployed hosts use only a validated https origin and never fall back to loopback', () => {
    const location = { hostname: 'main--exl-academy--noormd08.aem.live' };
    assert.equal(resolveApiOrigin({ location, doc: doc('https://api.example.com') }), 'https://api.example.com');
    assert.equal(resolveApiOrigin({ location, doc: doc('https://api.example.com:8443') }), 'https://api.example.com:8443');
    assert.throws(() => resolveApiOrigin({ location, doc: doc(undefined) }), ApiConfigError);
    assert.throws(() => resolveApiOrigin({ location, doc: doc('') }), ApiConfigError);
  });

  test('rejects non-origin, insecure, credentialed and loopback values', () => {
    [
      'http://api.example.com', 'https://api.example.com/', 'https://api.example.com/v1',
      'https://user:pw@api.example.com', 'https://api.example.com?x=1', 'https://api.example.com#x',
      'https://127.0.0.1:9081', 'https://localhost', 'https://[::1]', ' https://api.example.com',
      'data:text/html,x', '//evil.example', 'not a url', 42, null,
    ].forEach((value) => assert.equal(parseApiOrigin(value), null, String(value)));
    assert.throws(
      () => resolveApiOrigin({ location: { hostname: 'site.example' }, doc: doc('http://127.0.0.1:9081') }),
      ApiConfigError,
    );
  });
});
