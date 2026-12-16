import { el } from '../../scripts/learning-block-utils.js';
import { readSuggestedCohorts } from '../../scripts/default-blocks.js';

const instances = new WeakMap();
let number = 0;
const STATUS = { UPCOMING: 'Upcoming', IN_PROGRESS: 'In progress' };

export function dispose(block) {
  instances.get(block)?.();
  instances.delete(block);
}

export default function decorate(block) {
  if (instances.has(block)) return;
  const source = readSuggestedCohorts(block);
  const data = { ...source, items: source.items.filter((item) => item.status !== 'COMPLETED') };
  const doc = block.ownerDocument;
  const view = doc.defaultView || window;
  number += 1;
  const heading = el(doc, 'h2', '', data.heading);
  heading.id = `suggested-cohorts-${number}`;
  block.setAttribute('role', 'region');
  block.setAttribute('aria-labelledby', heading.id);
  const header = el(doc, 'div', 'suggested-cohorts-header');
  const filters = el(doc, 'div', 'suggested-cohorts-filters');
  filters.setAttribute('role', 'group');
  filters.setAttribute('aria-label', 'Filter suggested cohorts by category');
  const navigation = el(doc, 'div', 'suggested-cohorts-navigation');
  const previous = el(doc, 'button', '', 'Previous');
  const next = el(doc, 'button', '', 'Next');
  const list = el(doc, 'ul', 'suggested-cohorts-list');
  list.id = `${heading.id}-items`;
  list.tabIndex = 0;
  list.setAttribute('aria-label', 'Suggested cohorts');
  [previous, next].forEach((button, index) => {
    button.type = 'button';
    button.setAttribute('aria-label', `${index === 0 ? 'Previous' : 'Next'} suggested cohorts`);
    button.setAttribute('aria-controls', list.id);
  });
  const cards = data.items.map((item, index) => {
    const li = el(doc, 'li', 'suggested-cohorts-card');
    const metadata = el(doc, 'p', 'suggested-cohorts-meta');
    metadata.append(el(doc, 'span', '', item.duration), el(doc, 'span', '', item.category));
    const media = el(doc, 'div', 'suggested-cohorts-media');
    media.setAttribute('aria-hidden', 'true');
    const icon = el(doc, 'span', 'suggested-cohorts-icon');
    const status = el(doc, 'span', 'suggested-cohorts-status', STATUS[item.status]);
    media.append(icon);
    const link = el(doc, 'a', 'suggested-cohorts-card-link');
    link.setAttribute('href', `/cohort/${item.id}`);
    const description = el(doc, 'p', 'suggested-cohorts-description', item.description);
    description.id = `${heading.id}-description-${index}`;
    link.setAttribute('aria-describedby', description.id);
    link.append(media, el(doc, 'h3', '', item.title));
    li.append(link, status, metadata, description);
    list.append(li);
    return { li, category: item.category };
  });
  navigation.append(previous, next);
  navigation.hidden = data.items.length === 0;
  filters.hidden = data.items.length === 0;
  header.append(filters, navigation);
  block.replaceChildren(heading, header);
  if (data.items.length) block.append(list);
  else block.append(el(doc, 'p', '', 'No cohorts are currently available.'));

  const update = () => {
    previous.setAttribute('aria-disabled', String(list.scrollLeft <= 1));
    next.setAttribute('aria-disabled', String(list.scrollLeft + list.clientWidth >= list.scrollWidth - 1));
  };
  const categories = data.items.length
    ? [null, ...new Set(data.items.map((item) => item.category))] : [];
  const buttons = categories.map((category) => {
    const button = el(doc, 'button', 'suggested-cohorts-filter', category ?? 'All');
    button.type = 'button';
    button.setAttribute('aria-pressed', String(category === null));
    button.setAttribute('aria-controls', list.id);
    button.addEventListener('click', () => {
      cards.forEach((card) => {
        card.li.hidden = category !== null && card.category !== category;
      });
      buttons.forEach((filter) => filter.setAttribute('aria-pressed', String(filter === button)));
      list.scrollTo({ left: 0, behavior: 'instant' });
      update();
    });
    filters.append(button);
    return button;
  });
  [previous, next].forEach((button, index) => button.addEventListener('click', () => {
    if (button.getAttribute('aria-disabled') === 'true') return;
    list.scrollBy({
      left: (index === 0 ? -1 : 1) * list.clientWidth,
      behavior: view.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }));
  list.addEventListener('scroll', update, { passive: true });
  let observer;
  if (typeof view.ResizeObserver === 'function') {
    observer = new view.ResizeObserver(update);
    observer.observe(list);
  }
  view.addEventListener('resize', update);
  update();
  instances.set(block, () => {
    observer?.disconnect();
    list.removeEventListener('scroll', update);
    view.removeEventListener('resize', update);
  });
}
