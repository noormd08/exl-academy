import {
  loadDetailBlock, el, list, section, link, chips, meta, breadcrumb, banner,
  formatDate, statusLabel,
} from '../../scripts/detail-pages.js';

export function renderCohort(doc, block, data) {
  const { cohort, program, courses } = data;
  doc.title = `${cohort.title} | EXL Academy synthetic demo`;
  const header = el(doc, 'div', 'detail-header');
  const status = el(doc, 'span', `detail-status detail-status-${cohort.status.toLowerCase()}`, statusLabel(cohort.status));
  header.append(
    el(doc, 'p', 'detail-eyebrow', 'Synthetic demo cohort'),
    el(doc, 'h1', '', cohort.title),
    status,
    el(doc, 'p', 'detail-summary', cohort.shortDescription),
    meta(doc, [
      ['Starts', formatDate(cohort.startDate)],
      ['Ends', formatDate(cohort.endDate)],
      ['Duration', `${cohort.duration.value} weeks`],
      ['Format', cohort.deliveryFormat],
      ['Category', cohort.category],
      ['Learning program', program ? program.title : 'Not part of a learning program'],
    ]),
  );
  const schedule = el(doc, 'ol', 'detail-schedule');
  cohort.schedule.forEach((entry) => {
    const item = el(doc, 'li');
    const course = courses.find((candidate) => candidate.id === entry.courseId);
    item.append(el(doc, 'strong', '', entry.weeks), ' ');
    if (course) item.append(link(doc, `/course/${course.id}`, course.title), ' - ');
    item.append(entry.focus);
    schedule.append(item);
  });
  const courseCards = el(doc, 'ul', 'detail-cards');
  courses.forEach((course) => {
    const card = el(doc, 'li', 'detail-card');
    card.append(
      link(doc, `/course/${course.id}`, course.title, 'detail-card-title'),
      el(doc, 'p', '', course.shortDescription),
      el(doc, 'p', 'detail-card-meta', `${course.duration.value} minutes - ${course.difficultyLevel}`),
    );
    courseCards.append(card);
  });
  block.append(
    breadcrumb(doc, 'cohort', cohort.title),
    header,
    section(doc, 'Overview', el(doc, 'p', '', cohort.description), el(doc, 'p', '', cohort.purpose)),
    section(doc, 'Who this is for', el(doc, 'p', '', cohort.audience)),
    section(doc, 'Learning objectives', list(doc, cohort.learningObjectives)),
    section(doc, 'Cohort expectations', list(doc, cohort.expectations)),
    section(doc, 'Schedule', schedule),
    section(doc, 'Courses in this cohort', courseCards),
    section(doc, 'Skills and topics', chips(doc, [...cohort.skills, ...cohort.topics])),
    section(
      doc,
      'Prerequisites',
      cohort.prerequisites.length ? list(doc, cohort.prerequisites) : el(doc, 'p', '', 'No prerequisites required.'),
    ),
    banner(doc),
  );
}

export default async function decorate(block) {
  return loadDetailBlock(block, 'cohort', renderCohort);
}
