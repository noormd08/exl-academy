import {
  action, appendActions, basicCard, cardList, chip, cleanDisplayCopy, date,
  decorateLearningBlock, el, EVIDENCE,
  labels, number, requireContent, rich, text, time,
} from '../../scripts/learning-block-utils.js';

export default function decorate(block) {
  decorateLearningBlock(block, 'skills-development', (rows, doc) => {
    const items = rows.map((row) => {
      const evidence = labels(row.evidence);
      requireContent(evidence.length && evidence.every((value) => Object.hasOwn(EVIDENCE, value)), 'Missing or unsupported skill evidence.');
      const assessmentFields = ['score', 'scoreScale', 'assessedAt', 'practiceLabel', 'provenance'];
      const supplied = assessmentFields.map((field) => Boolean(text(row[field])));
      const assessed = supplied.every(Boolean);
      requireContent(
        !supplied.some(Boolean) || (assessed && evidence.includes('ASSESSMENT')),
        'Incomplete or unsupported assessment evidence.',
      );
      const score = number(row.score);
      const scale = number(row.scoreScale, { min: 1 });
      if (assessed) {
        requireContent(score <= scale && text(row.provenance) === 'synthetic-demo', 'Invalid practice assessment.');
      }
      return {
        source: row,
        title: text(row.skill, true),
        description: text(row.description),
        category: text(row.category),
        evidence,
        assessed,
        assessedAt: date(row.assessedAt),
        score,
        scale,
        practiceLabel: text(row.practiceLabel),
        related: rich(row.related, 'learning-related'),
        action: action(row.action),
      };
    });
    return cardList(doc, items, (item) => {
      const { article, body } = basicCard(doc, item);
      if (item.category) body.append(el(doc, 'p', 'learning-meta-label', item.category));
      const details = el(doc, 'details', 'learning-skill-evidence');
      details.append(el(doc, 'summary', '', 'Evidence and related learning'));
      const evidence = el(doc, 'ul', 'learning-tags');
      item.evidence.forEach((value) => {
        const tag = el(doc, 'li');
        tag.append(chip(doc, EVIDENCE[value], value.toLowerCase().replaceAll('_', '-')));
        evidence.append(tag);
      });
      details.append(evidence);
      if (item.assessed) {
        details.append(el(doc, 'p', 'learning-practice-label', item.practiceLabel));
        body.append(el(doc, 'p', 'learning-score', `${text(item.source.score)} / ${text(item.source.scoreScale)}`));
        const meter = el(doc, 'meter', 'learning-assessment');
        meter.setAttribute('min', '0');
        meter.setAttribute('max', text(item.source.scoreScale));
        meter.setAttribute('value', text(item.source.score));
        meter.setAttribute('aria-label', cleanDisplayCopy(`Practice assessment score for ${item.title}`));
        meter.setAttribute('aria-valuetext', cleanDisplayCopy(`${text(item.source.score)} of ${text(item.source.scoreScale)}; ${item.practiceLabel}`));
        body.append(meter);
        details.append(time(doc, item.assessedAt, 'Assessed '));
      } else {
        body.append(el(doc, 'p', 'learning-unavailable', item.evidence.includes('ASSESSMENT') ? 'Assessment unavailable' : 'Not assessed'));
      }
      if (item.related?.textContent.trim()) details.append(el(doc, 'p', 'learning-meta-label', 'Related learning'), item.related);
      body.append(details);
      appendActions(doc, body, item.title, [{ link: item.action }]);
      return article;
    });
  });
}
