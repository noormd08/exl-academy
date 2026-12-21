import { el, appendProgress, time } from './learning-block-utils.js';
import { readLearningCollection, PERSONALIZED_PATHS } from './default-blocks.js';

const instances = new WeakMap();
let number = 0;

export function dispose(block) {
  instances.get(block)?.();
  instances.delete(block);
}

export function verifyLearningCollection(block) {
  return block.dataset.collectionReady === 'true'
    && block.querySelectorAll('[data-collection-id]').length === Number(block.dataset.collectionCount)
    && block.querySelectorAll('h2').length === 1;
}

export default function decorate(block) {
  if (instances.has(block)) return;
  const data = readLearningCollection(block);
  const paths = block.classList.contains(PERSONALIZED_PATHS);
  const doc = block.ownerDocument;
  const view = doc.defaultView || window;
  number += 1;
  const heading = el(doc, 'h2', '', data.heading);
  heading.id = `learning-collection-${number}`;
  block.classList.add('learning-collection');
  block.setAttribute('role', 'region');
  block.setAttribute('aria-labelledby', heading.id);
  const header = el(doc, 'div', 'learning-collection-header');
  const navigation = el(doc, 'div', 'learning-collection-navigation');
  const list = el(doc, 'ul', 'learning-collection-list');
  list.id = `${heading.id}-cards`;
  list.tabIndex = 0;
  list.setAttribute('aria-label', data.heading);
  const previous = el(doc, 'button', '', 'Previous');
  const next = el(doc, 'button', '', 'Next');
  [previous, next].forEach((button, index) => {
    button.type = 'button';
    button.setAttribute('aria-label', `${index === 0 ? 'Previous' : 'Next'} ${data.heading}`);
    button.setAttribute('aria-controls', list.id);
  });
  data.items.forEach((item) => {
    const card = el(doc, 'li', 'learning-collection-card');
    card.dataset.collectionId = item.loId;
    const article = el(doc, 'article');
    const artwork = item.kind === 'learningProgram' ? ' learning-collection-path-art' : '';
    const media = el(doc, 'div', `learning-collection-media${artwork}`);
    media.setAttribute('aria-hidden', 'true');
    if (paths) media.append(el(doc, 'span', 'learning-collection-art-label', 'Personalised Learning Path'));
    if (item.durationMinutes !== undefined) {
      media.append(el(doc, 'span', 'learning-collection-duration', `${item.durationMinutes} min`));
    } else if (item.duration) {
      media.append(el(doc, 'span', 'learning-collection-duration', item.duration));
    }
    const body = el(doc, 'div', 'learning-collection-body');
    if (paths) body.append(el(doc, 'span', 'learning-collection-state', item.state === 'STARTED' ? 'In progress' : 'Enrolled'));
    else {
      body.append(el(doc, 'span', 'learning-collection-kind', {
        course: 'Course', learningProgram: 'Learning program', cohort: 'Cohort',
      }[item.kind]));
    }
    if (item.deliveryFormat) body.append(el(doc, 'span', 'learning-collection-kind', item.deliveryFormat));
    if (item.cohortStatus) {
      body.append(el(
        doc,
        'span',
        'learning-collection-state',
        item.cohortStatus === 'UPCOMING' ? 'Upcoming' : 'In progress',
      ));
    }
    const title = el(doc, 'h3', '', item.title);
    if (item.action) {
      const link = el(doc, 'a', '', item.title);
      link.setAttribute('href', item.action.href);
      title.replaceChildren(link);
    }
    body.append(title);
    if (item.category) body.append(el(doc, 'p', '', item.category));
    if (item.startDate) body.append(time(doc, item.startDate, 'Starts '));
    if (item.endDate) body.append(time(doc, item.endDate, 'Ends '));
    if (paths) {
      appendProgress(doc, body, item.progressPercent, String(item.progressPercent), `${item.title} progress`, item.state);
    }
    if (item.description) {
      const details = el(doc, 'details', 'learning-collection-details');
      details.append(
        el(doc, 'summary', '', paths ? 'Program details' : 'Learning details'),
        el(doc, 'p', '', item.description),
      );
      body.append(details);
    }
    article.append(media, body);
    card.append(article);
    list.append(card);
  });
  navigation.append(previous, next);
  header.append(heading);
  if (data.items.length) header.append(navigation);
  block.replaceChildren(header);
  if (data.items.length) block.append(list);
  else {
    block.append(el(doc, 'p', 'learning-collection-empty', paths
      ? 'No enrolled or in-progress learning programs are available.'
      : 'No matching recommendations are available for this learner yet.'));
  }
  const update = () => {
    previous.setAttribute('aria-disabled', String(list.scrollLeft <= 1));
    next.setAttribute('aria-disabled', String(list.scrollLeft + list.clientWidth >= list.scrollWidth - 1));
  };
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
  block.dataset.collectionCount = String(data.items.length);
  block.dataset.collectionReady = 'true';
  instances.set(block, () => {
    observer?.disconnect();
    list.removeEventListener('scroll', update);
    view.removeEventListener('resize', update);
  });
}
