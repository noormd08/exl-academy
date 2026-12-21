import { renderCohortLayout } from '../../blocks/suggested-cohorts/cohort-layouts.js';
import { createCohortCard } from '../../blocks/suggested-cohorts/cohort-card.js';
import { createSuggestedCohortsDecorator } from '../../blocks/suggested-cohorts/suggested-cohorts.js';
import { createCohortMetadataAdapter } from '../../scripts/cohort-metadata.js';
import {
  bindCohortHandoff, createCohortFallbackSection, createCohortLoadingSection,
} from '../../scripts/cohort-presentation.js';
import { decorateSections, decorateBlocks, loadSection } from '../../scripts/aem.js';
import { cohortRecords, comparisonProof, cohortMetadataSource } from './cohort-presentation-records.js';

const counts = {
  'featured-stack': 4,
  'compact-grid': 4,
  'wide-pair': 2,
  spotlight: 1,
  'comparison-table': 3,
  carousel: 8,
  loading: 0,
  'image-success': 1,
  'image-failure': 1,
  'metadata-featured-stack': 4,
  'metadata-compact-grid': 4,
  'metadata-wide-pair': 2,
  'metadata-spotlight': 1,
  'metadata-comparison-table': 3,
  'metadata-gated-comparison': 8,
};
const params = new URLSearchParams(window.location.search);
const root = document.getElementById('fixture');
const node = (tag, text) => {
  const result = document.createElement(tag);
  if (text) result.textContent = text;
  return result;
};

async function renderExample(key) {
  if (key === 'loading') {
    root.append(createCohortLoadingSection(document));
    return root.querySelector('.suggested-cohorts');
  }
  const enriched = key.startsWith('metadata-');
  const layout = key === 'metadata-gated-comparison' ? 'comparison-table' : key.replace('metadata-', '');
  const items = cohortRecords.slice(0, key === 'metadata-gated-comparison' ? 3 : counts[key]);
  const metadataConfig = structuredClone(cohortMetadataSource);
  if (key === 'image-failure') metadataConfig.assets[0].src = '/test/fixtures/no-cohort-image.png';
  const resolveMetadata = createCohortMetadataAdapter(metadataConfig);
  const supplementalMetadata = new Map(resolveMetadata(cohortRecords)
    .map((item) => [item.cohort.id, item.presentationMetadata]));
  const section = createCohortFallbackSection(items, document);
  const block = section.children[0];
  root.append(section);
  if (key.endsWith('comparison-table') || key.startsWith('image-')) {
    block.classList.add('suggested-cohorts-adaptive');
    const heading = node('h2', 'Suggested Cohorts');
    heading.id = 'fixture-heading';
    block.setAttribute('role', 'region');
    block.setAttribute('aria-labelledby', heading.id);
    if (key.endsWith('comparison-table')) {
      const { element } = renderCohortLayout(layout, items, {
        doc: document,
        id: heading.id,
        comparisonMetadata: comparisonProof,
        ...(enriched ? { supplementalMetadata } : {}),
      });
      block.replaceChildren(heading, element);
    } else {
      const card = createCohortCard(items[0], {
        doc: document,
        id: heading.id,
        index: 0,
        variant: 'wide-pair',
        presentationMetadata: supplementalMetadata.get(items[0].id),
      });
      block.replaceChildren(heading, card.li);
      const media = block.querySelector('.suggested-cohorts-media');
      const before = media.getBoundingClientRect();
      const img = block.querySelector('img');
      await new Promise((resolve) => {
        if (img.complete) resolve();
        else {
          img.addEventListener('load', resolve, { once: true });
          img.addEventListener('error', resolve, { once: true });
        }
      });
      const after = media.getBoundingClientRect();
      if (Math.abs(before.width - after.width) > 1 || Math.abs(before.height - after.height) > 1) {
        throw new Error('Image loading shifted the media dimensions.');
      }
    }
    return block;
  }
  bindCohortHandoff(block, cohortRecords, key === 'carousel' ? undefined : {
    block: 'suggested-cohorts',
    version: 1,
    presentation: layout,
    selectedCohortIds: items.map((item) => item.id),
  });
  decorateSections(root);
  decorateBlocks(root);
  if (enriched) createSuggestedCohortsDecorator(resolveMetadata)(block);
  await loadSection(section);
  return block;
}

async function waitForImages(block) {
  await Promise.all([...block.querySelectorAll('img')].map((img) => new Promise((resolve) => {
    if (img.complete) resolve();
    else {
      img.addEventListener('load', resolve, { once: true });
      img.addEventListener('error', resolve, { once: true });
    }
  })));
}

async function checkExample(key, block) {
  const errors = [];
  const check = (condition, name) => { if (!condition) errors.push(name); };
  check(document.documentElement.scrollWidth <= window.innerWidth + 1, 'No page overflow');
  check(block.querySelectorAll('.suggested-cohorts-card').length === counts[key], 'Card count');
  check(block.querySelectorAll('h2').length === 1, 'Section heading');
  if (key === 'loading') {
    check(block.getAttribute('aria-busy') === 'true', 'Loading announcement');
    const motion = getComputedStyle(block.querySelector('.suggested-cohorts-skeleton')).animationName;
    check(window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? motion === 'none' : motion === 'suggested-cohorts-shimmer', 'Loading motion preference');
    return errors;
  }
  check(block.getAttribute('role') === 'region', 'Labelled region');
  check(block.querySelectorAll('a').length > 0, 'Working destinations');
  check([...block.querySelectorAll('a')].every((link) => /^\/cohort\/\d{6}$/.test(link.getAttribute('href'))), 'Internal links');
  check([...block.querySelectorAll('img')].every((img) => img.complete && img.naturalWidth > 0), 'No broken images');
  if (key === 'image-success') {
    check(block.querySelectorAll('img').length === 1
      && !block.querySelector('.suggested-cohorts-image-fallback'), 'Image revealed after load');
  } else if (key === 'image-failure') {
    check(block.querySelectorAll('img').length === 0
      && block.querySelector('.suggested-cohorts-image-fallback'), 'Failed image replaced');
  }
  const link = block.querySelector('a');
  link.focus({ preventScroll: true });
  check(document.activeElement === link, 'Keyboard focus target');
  if (key !== 'carousel') {
    check([...block.querySelectorAll('.suggested-cohorts-image-link')].every((image) => image.getBoundingClientRect().height >= 44), 'Image action target size');
  }
  const layout = key.replace('metadata-', '');
  const cards = [...block.querySelectorAll('.suggested-cohorts-card')];
  if (['featured-stack', 'compact-grid', 'wide-pair'].includes(layout)) {
    const columns = getComputedStyle(block.querySelector('.suggested-cohorts-layout')).gridTemplateColumns.split(' ').length;
    check(columns === (window.innerWidth <= 700 ? 1 : 2), 'Responsive grid columns');
    if (layout === 'featured-stack') check(cards[0].classList.contains('suggested-cohorts-card-featured'), 'Featured first');
  }
  const filters = [...block.querySelectorAll('.suggested-cohorts-category-filters button')];
  if (key.startsWith('metadata-') && !key.endsWith('comparison-table')) {
    const buttons = [...block.querySelectorAll('.suggested-cohorts-product-filter')];
    check(buttons.length === 3 && !block.textContent.includes('Unused synthetic product'), 'Eligible product options');
    const currentIds = () => [...block.querySelectorAll('.suggested-cohorts-card-link')]
      .map((item) => item.getAttribute('href').split('/').at(-1)).join(',');
    const initialIds = currentIds();
    buttons[1].focus({ preventScroll: true });
    buttons[1].click();
    check(document.activeElement === buttons[1], 'Filter focus survives rerender');
    check(currentIds() === [0, 1, 2, 4].map((i) => cohortRecords[i].id).join(','), 'Product A source ordering');
    check(Boolean(block.querySelector('.suggested-cohorts-layout'))
      === ['featured-stack', 'compact-grid'].includes(layout), 'Four-card cardinality');
    buttons[2].click();
    check(currentIds() === [0, 2].map((i) => cohortRecords[i].id).join(','), 'Product B source ordering');
    check(Boolean(block.querySelector('.suggested-cohorts-layout')) === (layout === 'wide-pair'), 'Two-card cardinality');
    filters.find((filter) => filter.textContent === 'Leadership').click();
    check(block.textContent.includes('No cohorts are currently available.'), 'Empty filter intersection');
    filters[0].click();
    buttons[0].click();
    check(currentIds() === initialIds, 'Original selection restored');
    await waitForImages(block);
    check(document.documentElement.scrollWidth <= window.innerWidth + 1, 'No filtered page overflow');
    if (key === 'metadata-gated-comparison') check(!block.querySelector('table'), 'Runtime comparison gated');
  } else if (filters.length > 2) {
    filters[2].click();
    check(cards.some((card) => getComputedStyle(card).display === 'none'), 'Filter hides cards visually');
    filters[0].click();
    check(cards.every((card) => getComputedStyle(card).display !== 'none'), 'All restores cards');
  }
  if (key.endsWith('comparison-table')) {
    const scroller = block.querySelector('.suggested-cohorts-comparison');
    check(block.querySelector('caption')?.textContent === 'Compare suggested cohorts', 'Table caption');
    check(block.querySelectorAll('[scope="col"]').length === 4, 'Column headers');
    if (window.innerWidth <= 700) {
      check(scroller.scrollWidth > scroller.clientWidth, 'Contained comparison scrolling');
      scroller.scrollLeft = 100;
      check(scroller.scrollLeft > 0, 'Comparison can scroll');
      scroller.scrollLeft = 0;
    }
  }
  return errors;
}

try {
  const requested = params.get('layout');
  if (requested && !Object.hasOwn(counts, requested)) throw new Error('Unsupported fixture layout.');
  if (params.get('embed') === '1') {
    root.dataset.mockLearnerState = 'ready';
    root.classList.add('mock-learner-page-results');
    const block = await renderExample(requested);
    await waitForImages(block);
    await document.fonts.ready;
    await new Promise((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(resolve));
    });
    const errors = await checkExample(requested, block);
    window.parent.postMessage({
      type: 'cohort-layout-check',
      key: requested,
      width: window.innerWidth,
      height: Math.ceil(document.body.getBoundingClientRect().height + 8),
      errors,
    }, window.location.origin);
  } else {
    document.body.classList.add('board');
    root.append(node('h1', 'Suggested Cohorts: isolated synthetic UI verification'));
    root.append(node('p', 'Synthetic POC metadata: mock cohort images and product associations only.'));
    root.append(node('p', 'Actual EDS decorator and shared renderers. No backend, AI or ALM requests. Comparison proof exists only in this test fixture.'));
    const summary = node('p', 'Checking layouts...');
    summary.setAttribute('role', 'status');
    root.append(summary);
    const cases = [];
    (requested ? [requested] : Object.keys(counts)).forEach((key) => {
      [1440, 768, 390].forEach((width) => {
        const label = node('h2', `${key}: ${width}px`);
        const result = node('p', 'Pending');
        result.className = 'case-result';
        const wrapper = node('div');
        wrapper.className = 'case-viewport';
        const frame = node('iframe');
        frame.className = 'case-frame';
        frame.title = `${key} at ${width}px`;
        frame.width = width;
        frame.height = 850;
        const scale = Math.min(1, Math.max(240, window.innerWidth - 48) / width);
        frame.style.transform = `scale(${scale})`;
        frame.src = `./cohort-presentations.html?embed=1&layout=${key}`;
        frame.id = `${key}-${width}`;
        wrapper.append(frame);
        root.append(label, result, wrapper);
        cases.push({
          key, width, frame, result, wrapper, scale,
        });
      });
    });
    window.addEventListener('message', (event) => {
      if (event.origin !== window.location.origin || event.data?.type !== 'cohort-layout-check') return;
      const record = cases.find(({ frame }) => frame.contentWindow === event.source);
      if (!record) return;
      record.errors = event.data.errors;
      record.frame.height = event.data.height;
      record.wrapper.style.height = `${event.data.height * record.scale}px`;
      record.result.textContent = record.errors.length ? `FAIL: ${record.errors.join(', ')}` : 'PASS: applicable layout, accessibility and interaction checks';
      const finished = cases.filter((entry) => entry.errors !== undefined);
      const failures = finished.filter((entry) => entry.errors.length);
      summary.textContent = `${finished.length}/${cases.length} checked; ${failures.length} failures.`;
    });
  }
} catch (error) {
  root.append(node('p', `Fixture failed: ${error.message}`));
  // eslint-disable-next-line no-console
  console.error(error);
}
