import {
  el, basicCard, learningCard, appendImage, chip, appendState, appendProgress,
  appendActions, time, LearningContentError,
} from '../../scripts/learning-block-utils.js';
import { readPersonalizedHero } from '../../scripts/personalized-hero-contract.js';

const decorated = new WeakSet();
const cleanups = new WeakMap();
let sequence = 0;

function card(doc, item) {
  const { article, body } = item.kind === 'achievement' ? basicCard(doc, item) : learningCard(doc, item);
  article.dataset.heroItemId = item.id;
  if (item.kind === 'achievement') {
    body.prepend(chip(doc, item.type === 'COURSE_COMPLETION' ? 'Course-completion award' : 'Program-completion award'));
    appendImage(doc, article, item.image);
    appendState(doc, body, item.state);
    body.append(
      el(doc, 'p', '', item.relatedLearning),
      time(doc, item.awardedAt, 'Awarded '),
      el(doc, 'p', 'learning-notice', 'Explicit synthetic award; not an official qualification.'),
    );
  } else {
    appendState(doc, body, item.state);
    appendProgress(doc, body, item.progress, item.progressText, `Learning progress for ${item.title}`, item.state);
  }
  appendActions(doc, body, item.title, [
    { link: item.action, variant: 'primary' }, { link: item.secondaryAction },
  ]);
  return article;
}

function carousel(block, data, header, content) {
  const doc = block.ownerDocument;
  const view = doc.defaultView;
  const viewport = el(doc, 'div', 'personalized-hero-viewport');
  viewport.id = `${header.id}-cards`;
  if (data.items.length === 1) viewport.classList.add('personalized-hero-single');
  const list = el(doc, 'ul', 'personalized-hero-slides');
  const slides = data.items.map((item) => {
    const li = el(doc, 'li');
    li.append(card(doc, item));
    list.append(li);
    return li;
  });
  viewport.append(list);
  const controls = el(doc, 'div', 'personalized-hero-controls');
  const navigation = el(doc, 'div', 'personalized-hero-navigation');
  const previous = el(doc, 'button', 'button secondary', 'Previous');
  const next = el(doc, 'button', 'button secondary', 'Next');
  const position = el(doc, 'span', 'personalized-hero-position');
  const pagination = el(doc, 'div', 'personalized-hero-pagination');
  pagination.setAttribute('role', 'group');
  pagination.setAttribute('aria-label', 'Learning card pages');
  const announcement = el(doc, 'p', 'personalized-hero-announcement');
  announcement.setAttribute('role', 'status');
  announcement.setAttribute('aria-live', 'polite');
  announcement.setAttribute('aria-atomic', 'true');
  [previous, next].forEach((button, index) => {
    button.type = 'button';
    button.setAttribute('aria-controls', viewport.id);
    button.setAttribute('aria-label', index === 0 ? 'Previous learning cards' : 'Next learning cards');
  });
  navigation.append(previous, position, next);
  controls.append(navigation, pagination, announcement);
  content.append(el(doc, 'h2', '', 'Your learning'), viewport, controls);
  let capacity = 1;
  let page = 0;
  let active = true;
  const indicators = [];

  function update(announce = false) {
    const pages = Math.ceil(slides.length / capacity);
    page = Math.max(0, Math.min(page, pages - 1));
    const first = page * capacity;
    slides.forEach((slide, index) => {
      slide.hidden = index < first || index >= first + capacity;
    });
    viewport.style.setProperty('--personalized-hero-columns', capacity);
    block.dataset.heroVisibleCards = capacity;
    block.dataset.heroPage = page + 1;
    block.dataset.heroPageCount = pages;
    controls.hidden = pages <= 1;
    previous.setAttribute('aria-disabled', String(page === 0));
    next.setAttribute('aria-disabled', String(page === pages - 1));
    position.textContent = `Page ${page + 1} of ${pages}`;
    const indicatorCount = pages > 1 && pages <= 4 ? pages : 0;
    let removedFocus = false;
    while (indicators.length > indicatorCount) {
      const button = indicators.pop();
      removedFocus = removedFocus || doc.activeElement === button;
      button.remove();
    }
    while (indicators.length < indicatorCount) {
      const index = indicators.length;
      const button = el(doc, 'button', 'personalized-hero-indicator', String(index + 1));
      button.type = 'button';
      button.setAttribute('aria-controls', viewport.id);
      indicators.push(button);
      pagination.append(button);
    }
    pagination.hidden = !indicatorCount;
    indicators.forEach((button, index) => {
      button.setAttribute('aria-label', `Show learning cards page ${index + 1} of ${pages}`);
      button.setAttribute('aria-current', index === page ? 'true' : 'false');
    });
    if (removedFocus) {
      if (pages > 1) (indicators[page] || previous).focus();
      else {
        header.setAttribute('tabindex', '-1');
        header.focus();
      }
    }
    if (announce) announcement.textContent = `${position.textContent}. Cards ${first + 1} to ${Math.min(first + capacity, slides.length)} of ${slides.length}.`;
  }

  function show(target) {
    if (target < 0 || target >= Math.ceil(slides.length / capacity) || target === page) return;
    page = target;
    update(true);
  }
  previous.addEventListener('click', () => show(page - 1));
  next.addEventListener('click', () => show(page + 1));
  pagination.addEventListener('click', (event) => {
    const index = indicators.indexOf(event.target);
    if (index !== -1) show(index);
  });
  controls.addEventListener('keydown', (event) => {
    if (event.target.tagName !== 'BUTTON' || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    show(page + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  function measure() {
    if (!active) return;
    const { width } = viewport.getBoundingClientRect();
    const visible = width >= 600 && slides.length > 1 ? 2 : 1;
    if (visible !== capacity) {
      const focused = slides.findIndex((slide) => slide.contains(doc.activeElement));
      const anchor = focused === -1 ? page * capacity : focused;
      capacity = visible;
      page = Math.floor(anchor / capacity);
    }
    update();
  }
  update();
  if (typeof view?.ResizeObserver === 'function') {
    const observer = new view.ResizeObserver(measure);
    observer.observe(viewport);
    cleanups.set(block, () => { active = false; observer.disconnect(); });
  } else if (view) {
    view.addEventListener('resize', measure);
    cleanups.set(block, () => { active = false; view.removeEventListener('resize', measure); });
  }
  measure();
}

export function dispose(block) {
  cleanups.get(block)?.();
  cleanups.delete(block);
}

export default function decorate(block) {
  if (decorated.has(block)) return;
  block.classList.add('learning-block');
  try {
    const data = readPersonalizedHero(block);
    const doc = block.ownerDocument;
    const header = el(doc, 'header', 'personalized-hero-header');
    const heading = el(doc, 'h1', '', data.heading);
    do {
      sequence += 1;
      heading.id = `personalized-hero-heading-${sequence}`;
    } while (doc.getElementById(heading.id));
    header.append(heading);
    if (data.description) header.append(el(doc, 'p', '', data.description));
    const content = el(doc, 'div', 'learning-content personalized-hero-content');
    block.replaceChildren(header, content);
    block.hidden = false;
    block.dataset.learningState = 'ready';
    block.dataset.heroStatus = data.status;
    block.dataset.heroCardCount = data.items.length;
    block.setAttribute('role', 'region');
    block.setAttribute('aria-labelledby', heading.id);
    if (data.items.length) {
      block.setAttribute('aria-roledescription', 'carousel');
      carousel(block, data, heading, content);
    }
  } catch (error) {
    if (!(error instanceof LearningContentError)) throw error;
    block.dataset.learningState = 'invalid';
    block.hidden = false;
    const notice = el(block.ownerDocument, 'p', 'learning-error', 'This supplied personalized Hero is unavailable.');
    notice.setAttribute('role', 'alert');
    block.replaceChildren(notice);
    // eslint-disable-next-line no-console
    console.warn(`[personalized-hero-carousel] ${error.message}`);
  }
  decorated.add(block);
}
