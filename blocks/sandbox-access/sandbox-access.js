import { decoratePremium, node, hubAction } from '../../scripts/premium-hub-data.js';

export default function decorate(block) {
  decoratePremium(block, (doc, target, data) => {
    const source = data.sandbox;
    const content = node(doc, 'div', 'sandbox-access-content');
    const text = node(doc, 'div', 'text');
    text.append(
      node(doc, 'div', 'eyebrow', 'Sandbox'),
      node(doc, 'h2', 'title', source.title),
      node(doc, 'p', 'description', source.description),
    );
    const cta = node(doc, 'div', 'cta-container');
    cta.append(hubAction(doc, source.ctaLabel, source, source.canAccess && source.status === 'available', 'button-primary'));
    content.append(text, cta);
    target.dataset.accessState = source.status;
    target.replaceChildren(content);
  });
}
