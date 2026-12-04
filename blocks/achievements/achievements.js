import {
  action, appendActions, appendImage, appendState, basicCard, cardList, chip, choice, date,
  decorateLearningBlock, el, image, learningObject, requireContent, text, time,
} from '../../scripts/learning-block-utils.js';

export default function decorate(block) {
  decorateLearningBlock(block, 'achievements', (rows, doc) => {
    const items = rows.map((row) => {
      const type = choice(row.type, ['COURSE_COMPLETION', 'PROGRAM_COMPLETION'], true);
      const certificateStatus = choice(row.certificateStatus, ['UNAVAILABLE', 'SYNTHETIC_COMPLETION_RECORD']);
      const certificateId = text(row.certificateId);
      requireContent(text(row.provenance, true) === 'synthetic-demo', 'Unsupported award provenance.');
      requireContent(
        certificateStatus === 'SYNTHETIC_COMPLETION_RECORD'
          ? /^certificate:[A-Za-z0-9:_-]+$/.test(certificateId) : !certificateId,
        'Invalid supplied certificate evidence.',
      );
      return {
        source: row,
        title: text(row.title, true),
        description: text(row.description),
        type,
        loId: learningObject(row.loId, type === 'COURSE_COMPLETION' ? 'course' : 'learningProgram'),
        related: text(row.relatedLearning, true),
        state: choice(row.state, ['COMPLETED'], true),
        awardedAt: date(row.awardedAt),
        certificateStatus,
        certificateId,
        image: image(row.image),
        action: action(row.action),
      };
    });
    return cardList(doc, items, (item) => {
      const { article, body } = basicCard(doc, item);
      body.prepend(chip(doc, item.type === 'COURSE_COMPLETION' ? 'Course-completion award' : 'Program-completion award', 'completed'));
      appendState(doc, body, item.state);
      body.append(el(doc, 'p', 'learning-related', item.related));
      if (item.awardedAt) body.append(time(doc, item.awardedAt, 'Awarded '));
      body.append(el(doc, 'p', 'learning-notice', 'Explicit synthetic demo award.'));
      if (item.certificateStatus) {
        const notice = item.certificateStatus === 'UNAVAILABLE' ? 'Certificate unavailable'
          : `Internal synthetic completion record: ${item.certificateId}. Not an official credential.`;
        body.append(el(doc, 'p', 'learning-certificate', notice));
      }
      appendImage(doc, article, item.image);
      appendActions(doc, body, item.title, [{ link: item.action }]);
      return article;
    });
  });
}
