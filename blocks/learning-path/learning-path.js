import {
  action, appendActions, appendProgress, appendState, basicCard, chip, choice,
  decorateLearningBlock, el, learningObject, requireContent, rich, stateProgress, text,
} from '../../scripts/learning-block-utils.js';

export default function decorate(block) {
  decorateLearningBlock(block, 'learning-path', (rows, doc) => {
    const items = rows.map((row) => {
      const kind = choice(row.kind, ['summary', 'course', 'module', 'milestone'], true);
      const access = choice(row.access, ['AVAILABLE', 'LOCKED', 'UNAVAILABLE']);
      const link = action(row.action);
      requireContent(!link || !['LOCKED', 'UNAVAILABLE'].includes(access), 'Unavailable steps cannot supply an action.');
      if (kind === 'milestone') requireContent(!text(row.loId), 'A milestone cannot invent a catalog reference.');
      return {
        source: row,
        kind,
        title: text(row.title, true),
        description: text(row.description),
        loId: kind === 'milestone' ? null : learningObject(row.loId, kind === 'summary' ? 'learningProgram' : 'course', kind !== 'module'),
        ...stateProgress(row),
        access,
        action: link,
        prerequisites: rich(row.prerequisites, 'learning-prerequisites'),
      };
    });
    const summaries = items.filter((item) => item.kind === 'summary');
    requireContent(
      summaries.length <= 1 && (!summaries.length || items[0] === summaries[0]),
      'A program summary must precede the explicit steps.',
    );
    const steps = items.filter((item) => item.kind !== 'summary');
    if (!steps.length) return null;
    const content = el(doc, 'div', 'learning-content');
    const render = (item) => {
      const { article, body } = basicCard(doc, item);
      article.dataset.stepKind = item.kind;
      body.prepend(chip(doc, {
        summary: 'Learning program', course: 'Course', module: 'Module', milestone: 'Milestone',
      }[item.kind]));
      appendState(doc, body, item.state);
      if (item.access) body.append(chip(doc, { AVAILABLE: 'Available', LOCKED: 'Locked', UNAVAILABLE: 'Unavailable' }[item.access], 'access'));
      appendProgress(
        doc,
        body,
        item.progress,
        item.progressText,
        `${item.kind === 'summary' ? 'Overall learning path' : 'Learning'} progress for ${item.title}`,
        item.state,
      );
      if (item.prerequisites?.textContent.trim()) {
        body.append(el(doc, 'p', 'learning-meta-label', 'Supplied prerequisites'), item.prerequisites);
      }
      appendActions(doc, body, item.title, [{ link: item.action }]);
      return article;
    };
    if (summaries.length) {
      const summary = render(summaries[0]);
      summary.classList.add('learning-path-summary');
      content.append(summary);
    }
    const list = el(doc, 'ol', 'learning-path-steps');
    list.setAttribute('tabindex', '0');
    list.setAttribute('aria-label', 'Learning path steps');
    steps.forEach((item) => {
      const step = el(doc, 'li');
      step.append(render(item));
      list.append(step);
    });
    content.append(list);
    return content;
  });
}
