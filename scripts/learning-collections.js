import { el, appendProgress, time } from './learning-block-utils.js';
import { readLearningCollection, PERSONALIZED_PATHS, RECOMMENDED_LEARNINGS } from './default-blocks.js';
import { getAdaptivePresentation } from './adaptive-presentation.js';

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
  const name = paths ? PERSONALIZED_PATHS : RECOMMENDED_LEARNINGS;
  const requested = getAdaptivePresentation(block, name);
  const started = data.items.filter((item) => item.state === 'STARTED');
  const compatible = {
    'mixed-shelf': () => true,
    'featured-shelf': () => data.items.length >= 2,
    'role-shelf': () => true,
    'single-recommendation': () => data.items.length === 1,
    'status-grouped': () => true,
    'continue-path-hero': () => started.length === 1,
    'path-list': () => data.items.length >= 5,
    'single-path': () => data.items.length === 1 && data.items[0].state === 'ENROLLED',
    'title-led-tiles': () => true,
  };
  let layout = null;
  if (requested) {
    layout = paths ? 'status-grouped' : 'mixed-shelf';
    if (compatible[requested]?.()) layout = requested;
  }
  const doc = block.ownerDocument;
  const view = doc.defaultView || window;
  number += 1;
  const heading = el(doc, 'h2', '', data.heading);
  heading.id = `learning-collection-${number}`;
  block.classList.add('learning-collection');
  if (layout) {
    block.classList.add('learning-collection-adaptive', `learning-collection-layout-${layout}`);
    block.dataset.collectionPresentation = layout;
  }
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
  const cards = data.items.map((item) => {
    const card = el(doc, 'li', 'learning-collection-card');
    card.dataset.collectionId = item.loId;
    card.dataset.collectionKind = item.kind;
    const article = el(doc, 'article');
    const artwork = item.kind === 'learningProgram' ? ' learning-collection-path-art' : '';
    const media = el(doc, 'div', `learning-collection-media${artwork}`);
    if (item.durationMinutes === undefined && !item.duration && !paths) media.setAttribute('aria-hidden', 'true');
    if (paths) media.append(el(doc, 'span', 'learning-collection-art-label', 'Personalised Learning Path'));
    if (layout && !paths) {
      const badge = item.kind === 'cohort' ? 'Cohort' : (item.deliveryFormat || 'Course');
      media.append(el(doc, 'span', 'learning-collection-media-kind', badge));
      media.removeAttribute('aria-hidden');
    }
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
    const grouped = layout === 'status-grouped'
      || (layout === 'continue-path-hero' && item.state !== 'STARTED');
    const title = el(doc, grouped ? 'h4' : 'h3', '', item.title);
    if (item.action) {
      const link = el(doc, 'a', '', item.title);
      link.setAttribute('href', item.action.href);
      title.replaceChildren(link);
    }
    if (layout === 'title-led-tiles') media.append(title);
    else body.append(title);
    if (layout === 'path-list' && item.durationMinutes !== undefined) {
      body.append(el(doc, 'span', 'learning-collection-list-duration', `${item.durationMinutes} min`));
    }
    if (item.category) body.append(el(doc, 'p', '', item.category));
    if (item.startDate) body.append(time(doc, item.startDate, 'Starts '));
    if (item.endDate) body.append(time(doc, item.endDate, 'Ends '));
    if (paths) {
      appendProgress(doc, body, item.progressPercent, String(item.progressPercent), `${item.title} progress`, item.state);
    }
    if (item.description && layout && !paths) {
      body.append(el(doc, 'p', 'learning-collection-description', item.description));
    } else if (item.description) {
      const details = el(doc, 'details', 'learning-collection-details');
      details.append(
        el(doc, 'summary', '', paths ? 'Program details' : 'Learning details'),
        el(doc, 'p', '', item.description),
      );
      body.append(details);
    }
    article.append(media, body);
    card.append(article);
    return { item, card };
  });
  if (layout === 'status-grouped' || layout === 'continue-path-hero') {
    const hero = layout === 'continue-path-hero'
      ? cards.find(({ item }) => item.state === 'STARTED') : null;
    if (hero) {
      hero.card.classList.add('learning-collection-hero');
      list.append(hero.card);
    }
    ['STARTED', 'ENROLLED'].forEach((state) => {
      const members = cards.filter(({ item }) => (
        item.state === state && (!hero || item !== hero.item)
      ));
      if (!members.length) return;
      const group = el(doc, 'li', 'learning-collection-group');
      const section = el(doc, 'section');
      const label = state === 'STARTED' ? 'In progress' : 'Enrolled';
      const groupHeading = el(doc, 'h3', 'learning-collection-group-heading', label);
      const count = el(doc, 'span', 'learning-collection-group-count', String(members.length));
      count.setAttribute('aria-label', `${members.length} ${members.length === 1 ? 'path' : 'paths'}`);
      groupHeading.append(count);
      const groupList = el(doc, 'ul', 'learning-collection-group-list');
      members.forEach(({ card }) => groupList.append(card));
      section.append(groupHeading, groupList);
      group.append(section);
      list.append(group);
    });
  } else if (layout === 'featured-shelf') {
    cards[0].card.classList.add('learning-collection-hero');
    list.append(cards[0].card);
    const supporting = el(doc, 'li', 'learning-collection-featured-support');
    const supportingList = el(doc, 'ul', 'learning-collection-featured-support-list');
    cards.slice(1).forEach(({ card }) => supportingList.append(card));
    supporting.append(supportingList);
    list.append(supporting);
  } else {
    cards.forEach(({ card }) => {
      if (layout === 'single-recommendation' || layout === 'single-path') {
        card.classList.add('learning-collection-hero');
      }
      list.append(card);
    });
  }
  navigation.append(previous, next);
  header.append(heading);
  const carousel = !layout || ['mixed-shelf', 'role-shelf', 'title-led-tiles'].includes(layout);
  if (data.items.length && carousel) header.append(navigation);
  block.replaceChildren(header);
  if (layout === 'role-shelf') block.append(el(doc, 'p', 'learning-collection-role', 'Recommended for your role'));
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
  if (carousel) list.addEventListener('scroll', update, { passive: true });
  let observer;
  if (carousel && typeof view.ResizeObserver === 'function') {
    observer = new view.ResizeObserver(update);
    observer.observe(list);
  }
  if (carousel) {
    view.addEventListener('resize', update);
    update();
  }
  block.dataset.collectionCount = String(data.items.length);
  block.dataset.collectionReady = 'true';
  instances.set(block, () => {
    observer?.disconnect();
    if (carousel) {
      list.removeEventListener('scroll', update);
      view.removeEventListener('resize', update);
    }
  });
}
