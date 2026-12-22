import {
  appendActions, appendProgress, appendState, cardList, decorateLearningBlock,
  el, learningCard, learningItem, stateProgress,
} from '../../scripts/learning-block-utils.js';
import { getAdaptivePresentation } from '../../scripts/adaptive-presentation.js';

const instances = new WeakMap();
const PRESENTATIONS = new Set(['progress-grid', 'resume-list', 'featured-progress', 'resume-hero', 'scrolling-row']);
let listNumber = 0;

export function dispose(block) {
  instances.get(block)?.forEach((cleanup) => cleanup());
  instances.delete(block);
}

export function decorateContinueLearning(block, { presentation } = {}) {
  decorateLearningBlock(block, 'continue-learning', (rows, doc) => {
    const items = rows.map((row) => ({
      ...learningItem(row, 'course'), ...stateProgress(row, { started: true }),
    }));
    const layout = PRESENTATIONS.has(presentation)
      && (presentation !== 'featured-progress' || items.length >= 2)
      && (presentation !== 'resume-hero' || items.length === 1)
      && (presentation !== 'scrolling-row' || items.length >= 6)
      ? presentation : 'progress-grid';
    const list = cardList(doc, items, (item) => {
      const { article, body } = learningCard(doc, item);
      if (item.format) {
        const format = el(doc, 'span', 'continue-learning-format', item.format);
        format.setAttribute('aria-hidden', 'true');
        article.append(format);
      }
      appendState(doc, body, item.state);
      appendProgress(doc, body, item.progress, item.progressText, `Learning progress for ${item.title}`, item.state);
      const description = body.querySelector('.learning-description');
      if (description && layout === 'progress-grid') {
        const details = el(doc, 'details', 'continue-learning-details');
        details.append(el(doc, 'summary', '', 'Course details'), description);
        body.append(details);
      }
      appendActions(doc, body, item.title, [{ link: item.action, variant: 'primary' }]);
      if (layout === 'resume-list') {
        const content = el(doc, 'div', 'continue-learning-row-content');
        const activity = el(doc, 'div', 'continue-learning-row-activity');
        let isActivity = false;
        [...body.children].forEach((child) => {
          if (child.classList.contains('learning-chip-started')) isActivity = true;
          (isActivity ? activity : content).append(child);
        });
        body.append(content, activity);
      }
      return article;
    });
    list.classList.add(`continue-learning-layout-${layout}`);
    block.dataset.continueLearningPresentation = layout;
    const updateFeatured = () => {
      let featured = false;
      [...list.children].forEach((card) => {
        card.classList.remove('continue-learning-featured');
        if (['featured-progress', 'resume-list'].includes(layout) && !card.hidden && !featured) {
          card.classList.add('continue-learning-featured');
          featured = true;
        }
      });
    };
    updateFeatured();
    const categories = [...new Set(items.map((item) => item.category).filter(Boolean))];
    if (!categories.length && layout !== 'scrolling-row') return list;
    const choices = categories.length > 1 || items.some((item) => !item.category)
      ? [null, ...categories] : categories;
    const content = el(doc, 'div', 'learning-content continue-learning-content');
    const filters = el(doc, 'div', 'continue-learning-filters');
    filters.setAttribute('role', 'group');
    filters.setAttribute('aria-label', 'Filter continue learning by category');
    const status = el(doc, 'p', 'continue-learning-filter-status');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.setAttribute('aria-atomic', 'true');
    const cleanups = [];
    let updateNavigation = () => {};
    const buttons = choices.map((category, index) => {
      const button = el(doc, 'button', '', category ?? 'All');
      button.type = 'button';
      button.setAttribute('aria-pressed', String(index === 0));
      const onClick = () => {
        let visible = 0;
        [...list.children].forEach((card, cardIndex) => {
          card.hidden = category !== null && items[cardIndex].category !== category;
          if (!card.hidden) visible += 1;
        });
        updateFeatured();
        updateNavigation();
        buttons.forEach((filter) => filter.setAttribute('aria-pressed', String(filter === button)));
        status.textContent = visible ? `${visible} ${visible === 1 ? 'course' : 'courses'} shown.` : 'No courses match this filter.';
      };
      button.addEventListener('click', onClick);
      cleanups.push(() => button.removeEventListener('click', onClick));
      filters.append(button);
      return button;
    });
    if (categories.length) content.append(filters, status);
    if (layout === 'scrolling-row') {
      const view = doc.defaultView || window;
      const navigation = el(doc, 'div', 'continue-learning-navigation');
      listNumber += 1;
      list.id = `continue-learning-row-${listNumber}`;
      list.tabIndex = 0;
      list.setAttribute('aria-label', 'Continue learning courses');
      const previous = el(doc, 'button', '', 'Previous');
      const next = el(doc, 'button', '', 'Next');
      const update = () => {
        previous.setAttribute('aria-disabled', String(list.scrollLeft <= 1));
        next.setAttribute('aria-disabled', String(list.scrollLeft + list.clientWidth >= list.scrollWidth - 1));
      };
      updateNavigation = update;
      [previous, next].forEach((button, index) => {
        button.type = 'button';
        button.setAttribute('aria-label', `${index === 0 ? 'Previous' : 'Next'} courses`);
        button.setAttribute('aria-controls', list.id);
        const onClick = () => {
          if (button.getAttribute('aria-disabled') === 'true') return;
          list.scrollBy({
            left: (index === 0 ? -1 : 1) * list.clientWidth,
            behavior: view.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
          });
        };
        button.addEventListener('click', onClick);
        cleanups.push(() => button.removeEventListener('click', onClick));
      });
      list.addEventListener('scroll', update, { passive: true });
      view.addEventListener('resize', update);
      let observer;
      if (typeof view.ResizeObserver === 'function') {
        observer = new view.ResizeObserver(update);
        observer.observe(list);
      }
      cleanups.push(() => {
        observer?.disconnect();
        list.removeEventListener('scroll', update);
        view.removeEventListener('resize', update);
      });
      navigation.append(previous, next);
      content.append(navigation);
      update();
    }
    instances.set(block, cleanups);
    content.append(list);
    return content;
  });
}

export default function decorate(block) {
  decorateContinueLearning(block, { presentation: getAdaptivePresentation(block, 'continue-learning') });
}
