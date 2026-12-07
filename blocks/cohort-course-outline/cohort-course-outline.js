import { COURSE_OUTLINE, readCourseOutline } from '../../scripts/course-outline-contract.js';
import {
  el, chip, appendProgress, LearningContentError,
} from '../../scripts/learning-block-utils.js';

const decorated = new WeakSet();
let instanceNumber = 0;

function progress(doc, target, record, title) {
  if (record.statusLabel !== null) {
    target.append(chip(doc, record.statusLabel, record.status.toLowerCase().replace('_', '-')));
  } else target.append(el(doc, 'p', 'learning-unavailable', 'Completion status unavailable'));
  appendProgress(
    doc,
    target,
    record.progressPercent,
    record.progressPercent === null ? '' : String(record.progressPercent),
    `Progress for ${title}`,
    record.status,
  );
}

function item(doc, record) {
  const li = el(doc, 'li', 'course-outline-item');
  li.dataset.itemId = record.id;
  li.dataset.sectionId = record.sectionId;
  if (record.loId !== null) li.dataset.loId = record.loId;
  li.append(el(doc, 'h4', '', record.title));
  if (record.description !== null) li.append(el(doc, 'p', 'learning-description', record.description));
  if (record.durationMinutes !== null) li.append(el(doc, 'p', 'learning-meta', `${record.durationMinutes} min`));
  if (record.accessLabel !== null) li.append(el(doc, 'p', 'learning-meta', record.accessLabel));
  progress(doc, li, record, record.title);
  return li;
}

export default function decorate(block) {
  if (decorated.has(block)) return;
  const doc = block.ownerDocument;
  try {
    const data = readCourseOutline(block);
    do { instanceNumber += 1; } while (doc.getElementById(`course-outline-${instanceNumber}`));
    const prefix = `course-outline-${instanceNumber}`;
    const header = el(doc, 'header', 'learning-header course-outline-header');
    const heading = el(doc, 'h2', '', data.heading);
    heading.id = prefix;
    header.append(heading, el(doc, 'p', 'learning-notice', 'Synthetic demo curriculum; not ALM curriculum or a real cohort.'));
    if (data.context !== null) {
      const context = el(doc, 'div', 'course-outline-context');
      context.append(el(doc, 'p', 'course-outline-program-title', data.context.title));
      context.append(el(doc, 'p', 'learning-notice', `Enrollment binding: ${data.binding.enrollmentId}`));
      progress(doc, context, data.context, data.context.title);
      header.append(context);
    }
    if (data.message !== null) header.append(el(doc, 'p', 'learning-unavailable', data.message));
    const content = el(doc, 'div', 'course-outline-content');
    const sections = [];
    if (data.curriculum !== null) {
      content.append(el(doc, 'p', 'course-outline-curriculum-title', data.curriculum.title));
      const list = el(doc, 'ol', 'course-outline-sections');
      list.id = `${prefix}-sections`;
      data.curriculum.sections.forEach((record, index) => {
        const section = el(doc, 'li', 'course-outline-section');
        section.dataset.sectionId = record.id;
        section.dataset.curriculumId = record.curriculumId;
        const title = el(doc, 'h3');
        const summary = el(doc, 'div', 'course-outline-summary');
        summary.append(title);
        const state = el(doc, 'div', 'course-outline-state');
        progress(doc, state, record, record.title);
        summary.append(state);
        section.append(summary);
        if (record.description !== null) section.append(el(doc, 'p', 'learning-description', record.description));
        if (record.lessons?.length) {
          const button = el(doc, 'button', 'course-outline-toggle', record.title);
          button.type = 'button';
          const panel = el(doc, 'ol', 'course-outline-items');
          panel.id = `${prefix}-panel-${index + 1}`;
          panel.hidden = true;
          button.setAttribute('aria-expanded', 'false');
          button.setAttribute('aria-controls', panel.id);
          record.lessons.forEach((child) => panel.append(item(doc, child)));
          button.addEventListener('click', () => {
            const expanding = button.getAttribute('aria-expanded') === 'false';
            if (!expanding && panel.contains(doc.activeElement)) button.focus();
            panel.hidden = !expanding;
            button.setAttribute('aria-expanded', String(expanding));
          });
          title.append(button);
          section.append(panel);
        } else {
          title.textContent = record.title;
          if (record.lessons === null) section.append(el(doc, 'p', 'learning-unavailable', 'Section details unavailable'));
        }
        section.hidden = index >= 3;
        sections.push(section);
        list.append(section);
      });
      content.append(list);
      if (sections.length > 3) {
        const more = el(doc, 'button', 'course-outline-more', 'Show more sections');
        more.type = 'button';
        more.setAttribute('aria-expanded', 'false');
        more.setAttribute('aria-controls', list.id);
        more.addEventListener('click', () => {
          const showing = more.getAttribute('aria-expanded') === 'false';
          const hidingFocus = sections.slice(3).some((section) => (
            section.contains(doc.activeElement)
          ));
          if (!showing && hidingFocus) more.focus();
          sections.slice(3).forEach((section) => { section.hidden = !showing; });
          more.setAttribute('aria-expanded', String(showing));
          more.textContent = showing ? 'Show fewer sections' : 'Show more sections';
        });
        content.append(more);
      }
    }
    block.classList.add('learning-block');
    block.dataset.learningState = 'ready';
    block.dataset.outlineStatus = data.status;
    block.dataset.outlineSectionCount = String(sections.length);
    block.setAttribute('role', 'region');
    block.setAttribute('aria-labelledby', heading.id);
    block.replaceChildren(header, content);
  } catch (error) {
    if (!(error instanceof LearningContentError)) throw error;
    const registered = block.classList.contains('block');
    [...block.attributes].forEach(({ name }) => {
      if (!['class', 'data-block-name', 'data-block-status'].includes(name)) {
        block.removeAttribute(name);
      }
    });
    block.className = `${COURSE_OUTLINE}${registered ? ' block' : ''} learning-block`;
    block.hidden = false;
    block.dataset.learningState = 'invalid';
    block.removeAttribute('role');
    block.removeAttribute('aria-labelledby');
    const notice = el(doc, 'p', 'learning-error', 'This supplied course outline is unavailable.');
    notice.setAttribute('role', 'alert');
    block.replaceChildren(notice);
    // eslint-disable-next-line no-console
    console.warn(`[${COURSE_OUTLINE}] ${error.message}`);
  }
  decorated.add(block);
}

export function verifyCourseOutline(block, { authored = false } = {}) {
  if (block.dataset.learningState === 'invalid') return authored && block.querySelectorAll('.learning-error[role="alert"]').length === 1;
  return block.dataset.learningState === 'ready'
    && block.querySelectorAll(':scope > .course-outline-header > h2').length === 1
    && block.querySelectorAll(':scope > .course-outline-content').length === 1
    && block.querySelectorAll('h1,a,img,video,iframe,select').length === 0
    && block.querySelectorAll('.course-outline-section').length === Number(block.dataset.outlineSectionCount);
}
