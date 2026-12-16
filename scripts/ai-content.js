import { FACT_LABELS, namedFacts, text } from './learning-block-utils.js';
import { readLearningCollection } from './default-blocks.js';
import { MockLearnerPageError } from './mock-learner-page-api.js';

function requireAi(condition) {
  if (!condition) throw new MockLearnerPageError('The AI-content page does not match its source-backed sections.');
}

/** Reorder only the already-validated started-course rows before the existing decorator runs. */
export function prepareAiContent(staging, content) {
  const recommendations = staging.querySelector('.recommended-learnings');
  requireAi(recommendations);
  const cards = readLearningCollection(recommendations).items;
  requireAi(cards.length === content.recommendations.length
    && cards.every((item, index) => item.loId === content.recommendations[index].loId));
  const continuation = staging.querySelector('.continue-learning');
  if (!continuation) {
    requireAi(content.continuation.order.length === 0 && content.continuation.highlight === null);
    return;
  }
  const rows = [...continuation.children].slice(1);
  const byId = new Map(rows.map((row) => {
    const facts = namedFacts(row.children[1], FACT_LABELS);
    return [text(facts.loId, true), row];
  }));
  requireAi(byId.size === rows.length && rows.length === content.continuation.order.length
    && content.continuation.order.every((id) => byId.has(id)));
  content.continuation.order.forEach((id) => continuation.append(byId.get(id)));
}

/** Add model copy as text nodes after the EDS decorators have rendered canonical source facts. */
export function decorateAiContent(staging, content) {
  const doc = staging.ownerDocument;
  const cards = [...staging.querySelector('.recommended-learnings').querySelectorAll('[data-collection-id]')];
  requireAi(cards.length === content.recommendations.length);
  cards.forEach((card, index) => {
    const item = content.recommendations[index];
    requireAi(card.dataset.collectionId === item.loId);
    const body = card.querySelector('.learning-collection-body');
    requireAi(body);
    const explanation = doc.createElement('p');
    explanation.className = 'ai-content-explanation';
    explanation.textContent = `AI-generated: ${item.explanation.text}`;
    const details = doc.createElement('details');
    details.className = 'ai-content-evidence';
    const summary = doc.createElement('summary');
    summary.textContent = 'View supporting evidence';
    const list = doc.createElement('ul');
    item.explanation.evidence.forEach((evidence) => {
      const entry = doc.createElement('li');
      entry.textContent = `${evidence.kind}: ${evidence.text}`;
      list.append(entry);
    });
    details.append(summary, list);
    body.append(explanation, details);
  });
  const continuation = staging.querySelector('.continue-learning');
  if (continuation) {
    const cardsInOrder = continuation.querySelector('.learning-grid')?.children || [];
    requireAi(cardsInOrder.length === content.continuation.order.length);
    const index = content.continuation.order.indexOf(content.continuation.highlight);
    requireAi(index >= 0);
    const label = doc.createElement('p');
    label.className = 'ai-content-highlight';
    label.textContent = 'AI-suggested next course';
    cardsInOrder[index].prepend(label);
  }
}
