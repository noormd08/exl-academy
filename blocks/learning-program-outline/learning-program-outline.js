import {
  decoratePremium, node, progressBar, hubAction, STATE_LABELS,
} from '../../scripts/premium-hub-data.js';

let sequence = 0;

function toggle(doc, className, label, panel, prefix) {
  sequence += 1;
  panel.id = `${prefix}-${sequence}`;
  panel.hidden = true;
  const button = node(doc, 'button', className);
  button.setAttribute('type', 'button');
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-controls', panel.id);
  button.append(node(doc, 'span', 'outline-chevron', ''), node(doc, 'span', 'outline-toggle-title', label));
  button.addEventListener('click', () => {
    const opening = button.getAttribute('aria-expanded') === 'false';
    panel.hidden = !opening;
    button.setAttribute('aria-expanded', String(opening));
    if (!opening && panel.contains(doc.activeElement)) button.focus();
  });
  return button;
}

function moduleRow(doc, record) {
  const row = node(doc, 'div', 'outline-module');
  row.dataset.moduleId = record.id;
  const thumb = node(doc, 'div', 'outline-module-thumb');
  thumb.setAttribute('aria-hidden', 'true');
  const body = node(doc, 'div', 'outline-module-body');
  body.append(node(doc, 'span', 'outline-module-title-text', record.title));
  if (record.description) body.append(node(doc, 'p', 'outline-module-description', record.description));
  const meta = node(doc, 'div', 'outline-module-meta');
  if (record.deliveryFormat) meta.append(node(doc, 'span', 'badge badge-neutral', record.deliveryFormat));
  if (record.durationMinutes !== null && record.durationMinutes !== undefined) {
    meta.append(node(doc, 'span', '', `${record.durationMinutes} min`));
  }
  meta.append(node(doc, 'span', 'progress-status', STATE_LABELS[record.status] ?? 'Status unavailable'));
  const actions = node(doc, 'div', 'outline-module-actions');
  actions.append(hubAction(doc, 'Launch', record.action, record.access === 'AVAILABLE', 'outline-module-cta'));
  meta.append(actions);
  body.append(meta);
  row.append(thumb, body);
  return row;
}

export default function decorate(block) {
  decoratePremium(block, (doc, target, data) => {
    target.classList.add('home', 'consolidated');
    const cohort = node(doc, 'div', 'lpo-cohort lpo-cohort-home');
    const heading = node(doc, 'div', 'lpo-cohort-heading-wrap');
    heading.append(
      node(doc, 'h2', 'lpo-cohort-heading', data.cohort?.title ?? 'Cohort unavailable'),
      node(doc, 'span', 'badge badge-not-started', STATE_LABELS[data.cohort?.sourceStatus] ?? 'Status unavailable'),
    );
    heading.querySelector('.badge').dataset.status = data.cohort?.sourceStatus ?? 'unavailable';
    cohort.append(heading, hubAction(doc, 'See courses', data.cohort?.action));
    const card = node(doc, 'div', 'lpo-card');
    const weeks = node(doc, 'div', 'lpo-weeks');
    const header = node(doc, 'div', 'lpo-panel-header');
    header.append(node(doc, 'h2', 'lpo-title', 'My Course Outline'));
    weeks.append(header);
    const sections = data.outline?.curriculum?.sections ?? [];
    const panels = [];
    sections.forEach((record, index) => {
      const wrapper = node(doc, 'div');
      wrapper.dataset.weekIndex = String(index);
      wrapper.hidden = index >= 3;
      const week = node(doc, 'section', 'outline-week');
      week.dataset.weekId = record.id;
      const body = node(doc, 'div', 'outline-week-body accordion-body');
      const button = toggle(doc, 'outline-week-header', record.title, body, 'premium-week');
      const progress = node(doc, 'span', 'outline-week-progress');
      progress.append(
        progressBar(doc, record.progressPercent, `${record.title} progress`),
        node(doc, 'span', 'outline-week-progress-value', record.progressPercent === null ? '-' : `${record.progressPercent}%`),
      );
      const state = node(doc, 'span', 'progress-status', STATE_LABELS[record.status] ?? 'Status unavailable');
      state.dataset.status = record.status ?? 'unavailable';
      button.append(progress, state);
      (record.lessons ?? []).forEach((entry) => {
        if (entry.modules) {
          const course = node(doc, 'div', 'outline-course');
          course.dataset.courseId = entry.loId ?? entry.id;
          const courseBody = node(doc, 'div', 'outline-course-body accordion-body');
          entry.modules.forEach((module) => courseBody.append(moduleRow(doc, module)));
          course.append(toggle(doc, 'outline-course-toggle', entry.title, courseBody, 'premium-course'), courseBody);
          body.append(course);
        } else {
          // Existing curricula contain lessons, not a verified course → module mapping.
          body.append(moduleRow(doc, entry));
        }
      });
      if (record.lessons === null) body.append(node(doc, 'p', 'premium-unavailable', 'Section details unavailable.'));
      week.append(button, body);
      wrapper.append(week);
      panels.push(wrapper);
      weeks.append(wrapper);
    });
    if (!sections.length) {
      weeks.append(node(
        doc,
        'p',
        'premium-unavailable',
        data.outline?.message ?? 'No curriculum assignment is available for this learner.',
      ));
    }
    if (panels.length > 3) {
      const footer = node(doc, 'div', 'lpo-panel-footer');
      const more = node(doc, 'button', 'premium-show-more', 'Show more');
      more.setAttribute('type', 'button');
      more.setAttribute('data-course-outline-show-more', 'true');
      more.setAttribute('aria-expanded', 'false');
      sequence += 1;
      weeks.id = `premium-weeks-${sequence}`;
      more.setAttribute('aria-controls', weeks.id);
      more.addEventListener('click', () => {
        const expanded = more.getAttribute('aria-expanded') === 'false';
        panels.slice(3).forEach((panel) => { panel.hidden = !expanded; });
        more.setAttribute('aria-expanded', String(expanded));
        more.textContent = expanded ? 'Show less' : 'Show more';
      });
      footer.append(more);
      weeks.append(footer);
    }
    card.append(weeks);
    target.replaceChildren(cohort, card);
  });
}
