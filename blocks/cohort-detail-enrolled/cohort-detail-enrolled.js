import {
  decoratePremium, node, progressBar, safeHubUrl, STATE_LABELS,
} from '../../scripts/premium-hub-data.js';

export function applyWelcome(block, result) {
  const copy = block.querySelector('.welcome-personalized-copy');
  if (!copy) return false;
  const valid = result?.status === 'personalized' && typeof result.text === 'string'
    && result.text.length > 0 && result.text.length <= 200 && result.text === result.text.trim()
    && !/[<>\r\n]|https?:|www\.|\b(?:demo|synthetic|completed|completion|finished|earned|achieved|certified|mastered)\b|\b\d+(?:\.\d+)?\s*%/i.test(result.text);
  copy.textContent = valid ? result.text : '';
  copy.hidden = !valid;
  block.dataset.welcomeState = valid ? 'personalized' : 'fallback';
  return valid;
}

export default function decorate(block) {
  decoratePremium(block, (doc, target, data) => {
    const banner = node(doc, 'div', 'cohort-enrolled-banner');
    const imageWrapper = node(doc, 'div', 'cohort-bannerimage');
    if (safeHubUrl(data.banner?.src)) {
      const image = node(doc, 'img');
      image.setAttribute('src', data.banner.src);
      image.setAttribute('alt', data.banner.alt ?? '');
      image.setAttribute('fetchpriority', 'high');
      imageWrapper.append(image);
    }
    const content = node(doc, 'div', 'cohort-banner-content');
    const welcome = node(doc, 'div', 'welcome-section');
    const welcomeContent = node(doc, 'div', 'welcome-content');
    const label = node(doc, 'p', '', 'My Hub ');
    const premium = node(doc, 'img', 'icon-premium-icon');
    premium.setAttribute('src', '/icons/premium-icon.svg');
    premium.setAttribute('alt', '');
    premium.setAttribute('width', '18');
    premium.setAttribute('height', '18');
    label.append(premium);
    const hasName = data.learner.name.trim() !== data.learner.id;
    const title = node(doc, 'h1', 'welcome-title', hasName ? 'Welcome ' : 'Welcome back');
    if (hasName) {
      const name = node(doc, 'span', 'welcome-learner-name', data.learner.name);
      name.setAttribute('data-cs-mask', '');
      title.append(name);
    }
    title.append(',');
    const copy = node(doc, 'span', 'welcome-personalized-copy');
    copy.hidden = true;
    title.append(copy);
    welcomeContent.append(label, title);
    welcome.append(welcomeContent);
    const cards = node(doc, 'div', 'banner-progress-container');
    const card = node(doc, 'div', 'cohort-progress-card');
    const info = node(doc, 'div', 'cohort-info');
    const cohort = node(doc, 'div', 'cohort-progress');
    cohort.append(node(doc, 'span', 'cohort-label', data.cohort?.title ?? 'No cohort context available'));
    cohort.append(node(doc, 'span', 'cohort-progress-message', STATE_LABELS[data.cohort?.sourceStatus] ?? 'Enrollment unavailable'));
    info.append(cohort);
    card.append(info, progressBar(doc, data.cohort?.progressPercent ?? null, 'Cohort progress'));
    const weekly = node(doc, 'div', 'weekly-progress-card');
    const sections = data.outline?.curriculum?.sections;
    if (sections?.length) {
      const stats = node(doc, 'div', 'progress-stats');
      stats.append(
        node(doc, 'span', '', `${sections.filter((item) => item.status === 'COMPLETED').length}/${sections.length}`),
        node(doc, 'span', '', data.outline.curriculum.sectionKind === 'week' ? 'Weeks completed' : 'Sections completed'),
      );
      const indicators = node(doc, 'div', 'progress-indicators');
      sections.forEach((item) => {
        const indicator = progressBar(doc, item.progressPercent, item.title);
        indicator.classList.add('progress-indicator');
        indicator.replaceChildren();
        indicator.setAttribute('title', item.progressPercent === null
          ? `${item.title}: progress unavailable`
          : `${item.title}: ${item.progressPercent}%`);
        if (item.progressPercent !== null) {
          indicator.style.background = `conic-gradient(#4163ff ${item.progressPercent}%, #e8e8e8 0)`;
          if (item.progressPercent > 0 && item.progressPercent < 100) indicator.classList.add('is-partial');
          if (item.progressPercent === 100 && item.status === 'COMPLETED') indicator.classList.add('is-complete');
        }
        indicators.append(indicator);
      });
      weekly.append(stats, indicators);
    } else weekly.append(node(doc, 'p', '', 'Weekly progress unavailable'));
    cards.append(card, weekly);
    content.append(welcome, cards);
    banner.append(imageWrapper, content);
    target.dataset.welcomeState = 'fallback';
    target.replaceChildren(banner);
  });
}
