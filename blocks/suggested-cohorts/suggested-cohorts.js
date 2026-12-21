import { el, LearningContentError } from '../../scripts/learning-block-utils.js';
import { readSuggestedCohorts, COHORT_HEADING } from '../../scripts/default-blocks.js';
import { getCohortHandoff } from '../../scripts/cohort-presentation.js';
import { MockLearnerPageError } from '../../scripts/mock-learner-page-api.js';
import { resolveTrustedCohortMetadata } from '../../scripts/cohort-metadata.js';
import { createCohortCard } from './cohort-card.js';
import { renderCohortLayout, RUNTIME_COHORT_LAYOUTS, supportsCohortLayout } from './cohort-layouts.js';

const instances = new WeakMap();
let number = 0;

export function dispose(block) {
  instances.get(block)?.();
  instances.delete(block);
}

export function createSuggestedCohortsDecorator(resolveMetadata = resolveTrustedCohortMetadata) {
  return function decorate(block) {
    if (instances.has(block)) return;
    const handoff = getCohortHandoff(block);
    let source;
    let presentation = null;
    try {
      source = readSuggestedCohorts(block);
      if (handoff) {
        getCohortHandoff(block, source.items);
        if (RUNTIME_COHORT_LAYOUTS.includes(handoff.presentation?.presentation)) {
          presentation = handoff.presentation.presentation;
        } else if (handoff.presentation?.presentation) {
          // Product enrichment alone does not satisfy the runtime comparison contract.
          throw new MockLearnerPageError('The cohort presentation is not available.');
        }
      }
    } catch (error) {
      if (!handoff || !(error instanceof LearningContentError
      || error instanceof MockLearnerPageError)) throw error;
      // eslint-disable-next-line no-console
      console.warn('[suggested-cohorts] Invalid or unavailable presentation; using the selected carousel.');
    }
    const items = handoff?.selectedItems ?? source.items;
    const data = {
      heading: source?.heading ?? COHORT_HEADING,
      items: items.filter((item) => item.status !== 'COMPLETED'),
    };
    const candidates = data.items;
    const supplementalMetadata = new Map(resolveMetadata(candidates)
      .map((record) => [record.cohort.id, record.presentationMetadata]));
    const imageFailures = new Set();
    const products = [...new Map(candidates.flatMap((item) => (
      supplementalMetadata.get(item.id)?.products ?? []
    )).map((product) => [product.id, product])).values()];
    const doc = block.ownerDocument;
    const view = doc.defaultView || window;
    const cleanups = [];
    const listen = (target, type, listener) => {
      target.addEventListener(type, listener);
      cleanups.push(() => target.removeEventListener(type, listener));
    };
    number += 1;
    const heading = el(doc, 'h2', '', data.heading);
    heading.id = `suggested-cohorts-${number}`;
    block.setAttribute('role', 'region');
    block.setAttribute('aria-labelledby', heading.id);
    const header = el(doc, 'div', 'suggested-cohorts-header');
    const resultStatus = el(doc, 'p', 'suggested-cohorts-result-status');
    resultStatus.setAttribute('role', 'status');
    resultStatus.setAttribute('aria-live', 'polite');
    resultStatus.setAttribute('aria-atomic', 'true');
    let lastResultAnnouncement = '';
    header.append(resultStatus);
    const filters = el(doc, 'div', 'suggested-cohorts-filters suggested-cohorts-category-filters');
    filters.setAttribute('role', 'group');
    filters.setAttribute('aria-label', 'Filter suggested cohorts by category');
    const navigation = el(doc, 'div', 'suggested-cohorts-navigation');
    const previous = el(doc, 'button', '', 'Previous');
    const next = el(doc, 'button', '', 'Next');
    let list = el(doc, 'ul', 'suggested-cohorts-list');
    list.id = `${heading.id}-items`;
    list.tabIndex = 0;
    list.setAttribute('aria-label', 'Suggested cohorts');
    [previous, next].forEach((button, index) => {
      button.type = 'button';
      button.setAttribute('aria-label', `${index === 0 ? 'Previous' : 'Next'} suggested cohorts`);
      button.setAttribute('aria-controls', list.id);
    });
    navigation.append(previous, next);
    filters.hidden = candidates.length === 0;
    header.append(filters, navigation);

    const update = () => {
      previous.setAttribute('aria-disabled', String(list.scrollLeft <= 1));
      next.setAttribute('aria-disabled', String(list.scrollLeft + list.clientWidth >= list.scrollWidth - 1));
    };
    let cards;
    let observer;
    let renderedContent;
    const clearLayout = () => {
      cards?.forEach((card) => card.dispose());
      observer?.disconnect();
      list.removeEventListener('scroll', update);
      block.classList.remove(
        'suggested-cohorts-adaptive',
        ...RUNTIME_COHORT_LAYOUTS.map((key) => `suggested-cohorts-layout-${key}`),
      );
    };
    const render = (visibleItems, layout) => {
      clearLayout();
      if (layout) {
        const rendered = renderCohortLayout(layout, visibleItems, {
          doc, id: heading.id, supplementalMetadata, imageFailures,
        });
        list = rendered.element;
        cards = rendered.cards;
        block.classList.add('suggested-cohorts-adaptive', `suggested-cohorts-layout-${layout}`);
      } else {
        list = el(doc, 'ul', 'suggested-cohorts-list');
        list.id = `${heading.id}-items`;
        list.tabIndex = 0;
        list.setAttribute('aria-label', 'Suggested cohorts');
        cards = visibleItems.map((item, index) => {
          const card = createCohortCard(item, {
            doc,
            id: heading.id,
            index,
            presentationMetadata: supplementalMetadata.get(item.id),
            imageFailures,
          });
          list.append(card.li);
          return card;
        });
      }
      navigation.hidden = Boolean(layout) || visibleItems.length === 0;
      renderedContent?.remove();
      renderedContent = visibleItems.length ? list
        : el(doc, 'p', '', 'No cohorts are currently available.');
      block.append(renderedContent);
      list.addEventListener('scroll', update, { passive: true });
      if (typeof view.ResizeObserver === 'function') {
        observer = new view.ResizeObserver(update);
        observer.observe(list);
      }
      update();
    };
    let activeCategory = null;
    let activeProduct = null;
    const announceResults = (visibleItems, category, product) => {
      const count = visibleItems.length;
      const activeLabels = [category ? `category ${category}` : null,
        product ? `product ${product}` : null].filter(Boolean);
      const filterCopy = activeLabels.length ? `; ${activeLabels.join(', ')}` : '';
      const message = `${count} suggested cohort${count === 1 ? '' : 's'} shown${filterCopy}.`;
      if (message !== lastResultAnnouncement) {
        resultStatus.textContent = message;
        lastResultAnnouncement = message;
      }
    };
    const renderFiltered = () => {
      const filtered = candidates.filter((item) => (
        (activeCategory === null || item.category === activeCategory)
      && (activeProduct === null || supplementalMetadata.get(item.id)?.products?.some(
        (product) => product.id === activeProduct,
      ))
      ));
      const unfiltered = activeCategory === null && activeProduct === null;
      const visibleItems = unfiltered ? data.items : filtered;
      const layout = supportsCohortLayout(presentation, visibleItems) ? presentation : null;
      render(visibleItems, layout);
      const productLabel = activeProduct
        ? products.find((product) => product.id === activeProduct)?.label : null;
      announceResults(visibleItems, activeCategory, productLabel);
    };
    const categoryItems = products.length ? candidates : data.items;
    const categories = categoryItems.length
      ? [null, ...new Set(categoryItems.map((item) => item.category))] : [];
    const buttons = categories.map((category) => {
      const button = el(doc, 'button', 'suggested-cohorts-filter', category ?? 'All');
      button.type = 'button';
      button.setAttribute('aria-pressed', String(category === null));
      button.setAttribute('aria-controls', list.id);
      listen(button, 'click', () => {
        activeCategory = category;
        if (products.length) renderFiltered();
        else {
          cards.forEach((card) => {
            card.nodes.forEach((node) => {
              node.hidden = category !== null && card.category !== category;
            });
          });
          list.scrollTo({ left: 0, behavior: 'instant' });
          announceResults(cards.filter((card) => category === null
            || card.category === category).map((card) => card.category), category, null);
        }
        buttons.forEach((filter) => filter.setAttribute('aria-pressed', String(filter === button)));
        update();
      });
      filters.append(button);
      return button;
    });
    if (products.length) {
      const productFilters = el(doc, 'div', 'suggested-cohorts-filters suggested-cohorts-product-filters');
      productFilters.setAttribute('role', 'group');
      productFilters.setAttribute('aria-label', 'Filter suggested cohorts by product');
      const productButtons = [null, ...products].map((product) => {
        const button = el(doc, 'button', 'suggested-cohorts-filter suggested-cohorts-product-filter');
        button.textContent = product?.label ?? 'All products';
        button.type = 'button';
        button.setAttribute('aria-pressed', String(product === null));
        button.setAttribute('aria-controls', list.id);
        listen(button, 'click', () => {
          activeProduct = product?.id ?? null;
          productButtons.forEach((filter) => filter.setAttribute('aria-pressed', String(filter === button)));
          renderFiltered();
        });
        return button;
      });
      productFilters.append(...productButtons);
      header.prepend(productFilters);
    }
    [previous, next].forEach((button, index) => listen(button, 'click', () => {
      if (button.getAttribute('aria-disabled') === 'true') return;
      list.scrollBy({
        left: (index === 0 ? -1 : 1) * list.clientWidth,
        behavior: view.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
    }));
    view.addEventListener('resize', update);
    block.replaceChildren(heading, header);
    render(data.items, presentation);
    announceResults(data.items, null, null);
    instances.set(block, () => {
      clearLayout();
      cleanups.forEach((cleanup) => cleanup());
      view.removeEventListener('resize', update);
    });
  };
}

export default createSuggestedCohortsDecorator();
