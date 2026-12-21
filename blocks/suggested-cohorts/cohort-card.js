import { el, internalUrl, requireContent } from '../../scripts/learning-block-utils.js';
import { validateCohortCandidates } from '../../scripts/cohort-presentation.js';

export const COHORT_STATUS = Object.freeze({ UPCOMING: 'Upcoming', IN_PROGRESS: 'In progress' });

export function cohortDestination(item, doc) {
  requireContent(typeof item.id === 'string' && /^\d{6}$/.test(item.id), 'Invalid cohort destination.');
  return internalUrl(`/cohort/${item.id}`, doc);
}

export function createCohortMedia(doc, { image, decorative = false, imageFailures } = {}) {
  const media = el(doc, 'div', 'suggested-cohorts-media');
  const icon = el(doc, 'span', 'suggested-cohorts-icon');
  icon.setAttribute('aria-hidden', 'true');
  media.append(icon);
  const showFallback = () => {
    media.classList.add('suggested-cohorts-image-fallback');
    if (decorative) media.setAttribute('aria-hidden', 'true');
    else {
      media.setAttribute('role', 'img');
      media.setAttribute('aria-label', 'Cohort: no image available');
    }
    icon.hidden = false;
  };
  showFallback();
  if (image === undefined) return { media, dispose() {} };
  requireContent(
    image && typeof image.src === 'string' && typeof image.alt === 'string',
    'A cohort image requires a trusted local source and alternative text.',
  );
  const src = internalUrl(image.src, doc);
  if (imageFailures?.has(src)) return { media, dispose() {} };
  const img = doc.createElement('img');
  img.setAttribute('alt', image.alt);
  img.hidden = true;
  img.loading = 'eager';
  img.decoding = 'async';
  const settled = (event) => {
    img.removeEventListener('load', settled);
    img.removeEventListener('error', settled);
    if (event.type === 'error') {
      imageFailures?.add(src);
      img.remove();
      showFallback();
    } else {
      media.classList.remove('suggested-cohorts-image-fallback');
      media.removeAttribute('role');
      media.removeAttribute('aria-label');
      media.removeAttribute('aria-hidden');
      icon.hidden = true;
      img.hidden = false;
    }
  };
  img.addEventListener('load', settled, { once: true });
  img.addEventListener('error', settled, { once: true });
  img.setAttribute('src', src);
  media.append(img);
  return {
    media,
    dispose() {
      img.removeEventListener('load', settled);
      img.removeEventListener('error', settled);
    },
  };
}

export function createCohortCard(item, {
  doc, id, index, variant = 'carousel', tag = 'li', image, presentationMetadata, imageFailures,
}) {
  validateCohortCandidates([item]);
  const href = cohortDestination(item, doc);
  const card = el(doc, tag, `suggested-cohorts-card suggested-cohorts-card-${variant}`);
  const { media, dispose } = createCohortMedia(doc, {
    image: presentationMetadata?.image ?? image, decorative: variant === 'carousel', imageFailures,
  });
  const title = el(doc, 'h3', '', item.title);
  const status = el(doc, 'span', 'suggested-cohorts-status', COHORT_STATUS[item.status]);
  const metadata = el(doc, 'p', 'suggested-cohorts-meta');
  metadata.append(el(doc, 'span', '', item.duration), el(doc, 'span', '', item.category));
  presentationMetadata?.products?.forEach((product) => {
    const label = el(doc, 'span');
    label.textContent = product.label;
    metadata.append(label);
  });
  const description = el(doc, 'p', 'suggested-cohorts-description', item.description);
  description.id = `${id}-description-${index}`;
  const link = el(doc, 'a', 'suggested-cohorts-card-link');
  link.setAttribute('href', href);
  link.setAttribute('aria-describedby', description.id);
  if (variant === 'carousel') {
    link.append(media, title);
    card.append(link, status, metadata, description);
  } else {
    const imageLink = el(doc, 'a', 'suggested-cohorts-image-link');
    imageLink.setAttribute('href', href);
    imageLink.setAttribute('aria-label', `View cohort: ${item.title}`);
    imageLink.append(media);
    link.append(title);
    const content = el(doc, 'div', 'suggested-cohorts-content');
    if (variant === 'comparison') {
      link.removeAttribute('aria-describedby');
      content.append(link);
    } else {
      content.append(status, link, metadata, description);
      if (variant === 'spotlight') {
        const action = el(doc, 'a', 'suggested-cohorts-action', 'View cohort');
        action.setAttribute('href', href);
        action.setAttribute('aria-label', `View cohort: ${item.title}`);
        content.append(action);
      }
    }
    card.append(imageLink, content);
  }
  return {
    li: card, category: item.category, nodes: [card], dispose,
  };
}
