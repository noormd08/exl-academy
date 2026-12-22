const sources = new WeakMap();
export const PREMIUM_BLOCKS = Object.freeze([
  'cohort-detail-enrolled', 'learning-program-outline', 'cohort-discussion-board-simplified',
  'cohort-resources', 'sandbox-access',
]);
export const STATE_LABELS = Object.freeze({
  ENROLLED: 'Enrolled, not started',
  STARTED: 'In progress',
  COMPLETED: 'Completed',
  NOT_STARTED: 'Not Started',
  IN_PROGRESS: 'In progress',
});

export function requireHub(condition, message) {
  if (!condition) throw new Error(message);
}

export function node(doc, tag, className, text) {
  const result = doc.createElement(tag);
  if (className) result.className = className;
  if (text !== undefined) result.textContent = text;
  return result;
}

export function safeHubUrl(value) {
  if (typeof value !== 'string' || value.trim() !== value || /[\s\\]/.test(value)
    || [...value].some((char) => char.charCodeAt(0) < 32)) return null;
  if (!value.startsWith('/') && !value.startsWith('https://')) return null;
  try {
    const url = new URL(value, 'https://local.example');
    if (url.username || url.password || url.protocol !== 'https:' || value.startsWith('//')) return null;
    if ([...url.searchParams.keys()].some((key) => /token|jwt|signature|credential/i.test(key))) return null;
    return value;
  } catch { return null; }
}

const isText = (value) => typeof value === 'string' && value.trim().length > 0 && value.length <= 2000;
const percent = (value) => value === null || (Number.isFinite(value) && value >= 0 && value <= 100);
const validStatus = (value) => value === null || Object.hasOwn(STATE_LABELS, value);

function validateOutline(outline) {
  if (outline === null) return;
  requireHub(outline && ['ready', 'empty', 'unavailable'].includes(outline.status), 'Invalid curriculum state.');
  if (!outline.curriculum) return;
  requireHub(Array.isArray(outline.curriculum.sections) && outline.curriculum.sections.length <= 100, 'Invalid curriculum sections.');
  outline.curriculum.sections.forEach((week) => {
    requireHub(isText(week.id) && isText(week.title) && percent(week.progressPercent)
      && validStatus(week.status) && (week.lessons === null || Array.isArray(week.lessons)), 'Invalid curriculum section.');
    (week.lessons ?? []).forEach((course) => {
      requireHub(isText(course.id) && isText(course.title) && percent(course.progressPercent)
        && validStatus(course.status), 'Invalid curriculum entry.');
      if (course.modules !== undefined) {
        requireHub(Array.isArray(course.modules), 'Invalid course modules.');
        course.modules.forEach((module) => {
          requireHub(isText(module.id) && isText(module.title)
            && percent(module.progressPercent) && validStatus(module.status), 'Invalid course module.');
        });
      }
    });
  });
}

export function validatePremiumHub(data) {
  requireHub(data?.schemaVersion === 1 && data.demoOnly === true && data.source === 'synthetic-demo'
    && /^DEMO_USER_(?:\d{3}|01[1-4]_1)$/.test(data.learnerId) && data.learner?.id === data.learnerId
    && isText(data.learner.name), 'Invalid My Hub context.');
  requireHub(data.cohort === null || (isText(data.cohort?.id) && isText(data.cohort.title)
    && validStatus(data.cohort.sourceStatus) && percent(data.cohort.progressPercent)), 'Invalid cohort context.');
  validateOutline(data.outline);
  requireHub(['available', 'unavailable'].includes(data.discussions?.status)
    && Array.isArray(data.discussions.items) && data.discussions.items.length <= 50, 'Invalid discussion source.');
  data.discussions.items.forEach((item) => {
    requireHub(isText(item.id) && isText(item.author) && isText(item.subject)
      && isText(item.description) && Number.isSafeInteger(item.commentCount)
      && item.commentCount >= 0, 'Invalid discussion record.');
  });
  requireHub(['available', 'unavailable'].includes(data.resources?.status)
    && Array.isArray(data.resources.items) && data.resources.items.length <= 100, 'Invalid resource source.');
  data.resources.items.forEach((item) => {
    requireHub(isText(item.id) && isText(item.title) && /^[A-Z0-9]{1,10}$/.test(item.type)
      && typeof item.download === 'boolean' && safeHubUrl(item.href), 'Invalid resource record or URL.');
  });
  requireHub(data.sandbox && ['unavailable', 'provisioning', 'available', 'denied'].includes(data.sandbox.status)
    && typeof data.sandbox.canAccess === 'boolean' && isText(data.sandbox.title)
    && isText(data.sandbox.description) && isText(data.sandbox.ctaLabel), 'Invalid sandbox source.');
  if (data.sandbox.canAccess) {
    requireHub(data.sandbox.status === 'available' && safeHubUrl(data.sandbox.href), 'Sandbox access requires an approved URL and available state.');
  }
  return data;
}

/** Demo adapter boundary; never mix production identity into this contract. */
export function bindPremiumHub(block, data) {
  validatePremiumHub(data);
  sources.set(block, data);
}

export function premiumHubData(block) {
  const data = sources.get(block);
  requireHub(data, 'No Premium My Hub source adapter is attached.');
  return data;
}

export function decoratePremium(block, render) {
  if (block.dataset.premiumState) return;
  try {
    render(block.ownerDocument, block, premiumHubData(block));
    block.dataset.premiumState = 'ready';
  } catch (error) {
    block.dataset.premiumState = 'unavailable';
    const notice = node(block.ownerDocument, 'p', 'premium-unavailable', 'This My Hub section is unavailable.');
    notice.setAttribute('role', 'status');
    block.replaceChildren(notice);
    // eslint-disable-next-line no-console
    console.warn(`[premium-hub] ${error.message}`);
  }
}

export function progressBar(doc, value, label) {
  const wrapper = node(doc, 'span', 'progress-bar');
  if (value === null) {
    wrapper.setAttribute('aria-label', `${label}: progress unavailable`);
    wrapper.classList.add('is-unavailable');
  } else {
    wrapper.setAttribute('role', 'progressbar');
    wrapper.setAttribute('aria-label', label);
    wrapper.setAttribute('aria-valuemin', '0');
    wrapper.setAttribute('aria-valuemax', '100');
    wrapper.setAttribute('aria-valuenow', String(value));
    const fill = node(doc, 'span', 'progress-fill');
    fill.style.width = `${value}%`;
    wrapper.append(fill);
  }
  return wrapper;
}

export function hubAction(doc, text, action, permitted = true, className = '') {
  const href = permitted && safeHubUrl(action?.href);
  const result = node(doc, href ? 'a' : 'button', `premium-button ${className}`, text);
  if (href) result.setAttribute('href', href);
  else {
    result.setAttribute('type', 'button');
    result.setAttribute('disabled', '');
    result.setAttribute('aria-disabled', 'true');
    result.setAttribute('title', 'An authorized source action is not available.');
  }
  return result;
}
