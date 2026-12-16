import {
  el, basicCard, learningCard, cardList, appendImage, chip, appendState, appendProgress,
  appendActions, cleanDisplayCopy, time, LearningContentError,
} from '../../scripts/learning-block-utils.js';
import { readPersonalizedHero } from '../../scripts/personalized-hero-contract.js';

const decorated = new WeakSet();
let sequence = 0;

function card(doc, item) {
  const { article, body } = item.kind === 'achievement' ? basicCard(doc, item) : learningCard(doc, item);
  article.dataset.heroItemId = item.id;
  article.dataset.heroKind = item.kind;
  if (item.kind === 'achievement') {
    body.prepend(chip(doc, item.type === 'COURSE_COMPLETION' ? 'Course-completion award' : 'Program-completion award'));
    appendImage(doc, article, item.image);
    appendState(doc, body, item.state);
    body.append(
      el(doc, 'p', '', item.relatedLearning),
      time(doc, item.awardedAt, 'Awarded '),
    );
  } else {
    appendState(doc, body, item.state);
    appendProgress(doc, body, item.progress, item.progressText, `Learning progress for ${item.title}`, item.state);
  }
  const details = [...body.querySelectorAll('.learning-description, .learning-meta')];
  if (details.length) {
    const disclosure = el(doc, 'details', 'personalized-hero-details');
    disclosure.append(el(doc, 'summary', '', 'Learning details'), ...details);
    body.append(disclosure);
  }
  appendActions(doc, body, item.title, [
    { link: item.action, variant: 'primary' }, { link: item.secondaryAction },
  ]);
  return article;
}

function summaryCard(doc, items) {
  const li = el(doc, 'li', 'personalized-hero-summary');
  const article = el(doc, 'article', 'learning-card');
  const total = el(doc, 'div', 'personalized-hero-summary-total');
  total.append(
    el(doc, 'p', 'personalized-hero-total', String(items.length)),
    el(doc, 'p', '', items.every((item) => item.kind === 'achievement') ? 'Earned awards shown' : 'Learning highlights shown'),
  );
  article.append(el(doc, 'h3', '', 'Your learning snapshot'), total);
  const facts = el(doc, 'dl', 'personalized-hero-summary-facts');
  [
    ['In progress', items.filter((item) => item.state === 'STARTED').length],
    ['Not started', items.filter((item) => item.state === 'ENROLLED').length],
    ['Earned awards', items.filter((item) => item.kind === 'achievement').length],
  ].filter(([, count]) => count > 0).forEach(([label, count]) => {
    const fact = el(doc, 'div');
    fact.append(el(doc, 'dt', '', label), el(doc, 'dd', '', String(count)));
    facts.append(fact);
  });
  article.append(facts, el(doc, 'p', 'learning-notice', 'Based only on the highlights shown here, not your complete learning history.'));
  li.append(article);
  return li;
}

function cohortCards(doc, cohort) {
  const statusItem = el(doc, 'li');
  const statusCard = el(doc, 'article', 'learning-card personalized-hero-cohort');
  statusCard.dataset.heroCohortCard = 'status';
  const body = el(doc, 'div', 'learning-card-body');
  const status = {
    NOT_STARTED: 'Not started', ON_TRACK: 'On track', BEHIND: 'Behind', COMPLETED: 'Completed',
  }[cohort.status];
  body.append(
    el(doc, 'h3', 'learning-card-title', cohort.title),
    chip(doc, status),
  );
  appendProgress(
    doc,
    body,
    cohort.progressPercent,
    String(cohort.progressPercent),
    `Cohort progress for ${cohort.title}`,
    cohort.status,
  );
  const link = el(doc, 'a', 'personalized-hero-cohort-link', 'View cohort');
  link.setAttribute('href', `/cohort/${cohort.id}`);
  body.append(link);
  statusCard.append(body);
  statusItem.append(statusCard);

  const weeksItem = el(doc, 'li');
  const weeksCard = el(doc, 'article', 'learning-card personalized-hero-weeks');
  weeksCard.dataset.heroCohortCard = 'weeks';
  const completed = cohort.weekProgress.filter((value) => value === 100).length;
  weeksCard.append(
    el(doc, 'h3', '', 'Weeks completed'),
    el(doc, 'p', 'personalized-hero-weeks-count', `${completed}/${cohort.weekProgress.length}`),
  );
  const weeks = el(doc, 'ol', 'personalized-hero-week-list');
  weeks.setAttribute('aria-label', cleanDisplayCopy(`Weekly progress for ${cohort.title}`));
  cohort.weekProgress.forEach((value, index) => {
    const week = el(doc, 'li', '', String(value));
    week.setAttribute('role', 'img');
    week.setAttribute('aria-label', `Week ${index + 1}: ${value}% complete`);
    week.style.setProperty('--hero-week-progress', `${value}%`);
    weeks.append(week);
  });
  weeksCard.append(weeks);
  weeksItem.append(weeksCard);
  return [statusItem, weeksItem];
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
    header.append(el(doc, 'p', 'personalized-hero-eyebrow', 'Your learning'), heading);
    if (data.description) header.append(el(doc, 'p', '', data.description));
    const content = el(doc, 'div', 'learning-content personalized-hero-content');
    block.replaceChildren(header, content);
    block.hidden = false;
    block.dataset.learningState = 'ready';
    block.dataset.heroStatus = data.status;
    block.dataset.heroCardCount = data.items.length;
    block.dataset.heroCohort = String(Boolean(data.cohort));
    block.setAttribute('role', 'region');
    block.setAttribute('aria-labelledby', heading.id);
    if (data.items.length || data.cohort) {
      const list = cardList(doc, data.items, (item) => card(doc, item));
      list.classList.add('personalized-hero-cards');
      const [first, ...remaining] = [...list.children];
      list.replaceChildren(
        ...(data.cohort ? cohortCards(doc, data.cohort) : []),
        ...(first ? [first, summaryCard(doc, data.items), ...remaining] : []),
      );
      content.append(list);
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
