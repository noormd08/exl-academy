import {
  loadDetailBlock, el, list, section, link, chips, meta, breadcrumb, banner,
  formatDate, statusLabel,
} from '../../scripts/detail-pages.js';

export function renderCourse(doc, block, data) {
  const { course, prerequisites, cohorts } = data;
  doc.title = `${course.title} | EXL Academy synthetic demo`;
  const header = el(doc, 'div', 'detail-header');
  header.append(
    el(doc, 'p', 'detail-eyebrow', 'Synthetic demo course'),
    el(doc, 'h1', '', course.title),
    el(doc, 'p', 'detail-summary', course.shortDescription),
    meta(doc, [
      ['Duration', `${course.duration.value} minutes`],
      ['Difficulty', course.difficultyLevel],
      ['Format', course.deliveryFormat],
      ['Category', course.category],
    ]),
  );
  const modules = el(doc, 'ol', 'detail-modules');
  course.modules.forEach((module) => {
    const item = el(doc, 'li');
    item.append(el(doc, 'h3', '', module.title), el(doc, 'p', '', module.description), chips(doc, module.topics));
    modules.append(item);
  });
  const cohortCards = el(doc, 'ul', 'detail-cards');
  cohorts.forEach((cohort) => {
    const card = el(doc, 'li', 'detail-card');
    card.append(
      link(doc, `/cohort/${cohort.id}`, cohort.title, 'detail-card-title'),
      el(doc, 'p', '', cohort.shortDescription),
      el(doc, 'p', 'detail-card-meta', `${statusLabel(cohort.status)} - starts ${formatDate(cohort.startDate)}`),
    );
    cohortCards.append(card);
  });
  block.append(
    breadcrumb(doc, 'course', course.title),
    header,
    section(doc, 'Overview', el(doc, 'p', '', course.description)),
    section(doc, 'Who this is for', el(doc, 'p', '', course.audience)),
    section(doc, 'Learning objectives', list(doc, course.learningObjectives)),
    section(doc, 'Modules', modules),
    section(
      doc,
      'Prerequisites',
      prerequisites.length ? list(doc, prerequisites.map((item) => item.title)) : el(doc, 'p', '', 'No prerequisites required.'),
    ),
    section(doc, 'Skills and topics', chips(doc, [...course.skills, ...course.topics])),
    section(doc, 'Related cohorts', cohortCards),
    banner(doc),
  );
}

export default async function decorate(block) {
  return loadDetailBlock(block, 'course', renderCourse);
}
