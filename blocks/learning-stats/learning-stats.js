import {
  choice, decorateLearningBlock, el, instrument, number, requireContent, text,
} from '../../scripts/learning-block-utils.js';
import { moveInstrumentation } from '../../scripts/instrumentation.js';

const METRICS = [
  'enrolled-courses', 'started-courses', 'completed-courses', 'active-programs',
  'completed-programs', 'recorded-learning-hours', 'assessed-skills',
];

export default function decorate(block) {
  decorateLearningBlock(block, 'learning-stats', (rows, doc) => {
    const metrics = rows.map((row) => {
      const metric = choice(row.metric, METRICS, true);
      return {
        source: row,
        metric,
        label: text(row.label, true),
        value: number(row.value, { integer: metric !== 'recorded-learning-hours' }),
        raw: text(row.value),
        supporting: text(row.supporting),
      };
    });
    requireContent(new Set(metrics.map((item) => item.metric)).size === metrics.length, 'Duplicate supplied metric.');
    const list = el(doc, 'dl', 'learning-content learning-grid');
    metrics.forEach((item) => {
      const tile = el(doc, 'div', 'learning-card learning-stat');
      tile.dataset.learningItem = 'true';
      tile.dataset.metric = item.metric;
      moveInstrumentation(item.source.row, tile);
      tile.append(instrument(item.source.label, el(doc, 'dt', 'learning-stat-label', item.label)));
      tile.append(instrument(item.source.value, el(
        doc,
        'dd',
        `learning-stat-value${item.value === null ? ' learning-unavailable' : ''}`,
        item.value === null ? 'Unavailable' : item.raw,
      )));
      if (item.supporting) tile.append(instrument(item.source.supporting, el(doc, 'dd', 'learning-stat-supporting', item.supporting)));
      list.append(tile);
    });
    return list;
  });
}
