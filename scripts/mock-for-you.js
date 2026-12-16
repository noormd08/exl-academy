import { resolveApiOrigin } from './api-config.js';
import { cleanDisplayCopy } from './learning-block-utils.js';

const api = () => `${resolveApiOrigin()}/api/mock-for-you`;

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = cleanDisplayCopy(text);
  if (className) node.className = className;
  return node;
}

async function request(url, options) {
  const response = await fetch(url, { cache: 'no-store', ...options });
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error('The service returned an invalid response.');
  }
  if (!response.ok) throw new Error(data.error || 'The request failed.');
  return data;
}

const SAFE_TAGS = new Set(['DIV', 'SECTION', 'ARTICLE', 'H2', 'H3', 'H4', 'P']);
const SAFE_CLASSES = new Set([
  'mock-for-you-hero', 'mock-for-you-results-section', 'mock-for-you-courses',
  'mock-for-you-course', 'mock-for-you-label',
]);

function copySafeNode(node) {
  if (node.nodeType === 3) return document.createTextNode(node.textContent);
  if (node.nodeType !== 1 || !SAFE_TAGS.has(node.tagName)) {
    throw new Error('The service returned an unsupported section.');
  }
  const attributes = [...node.attributes];
  if (attributes.some(({ name, value }) => (
    name !== 'class' || value.split(/\s+/).some((item) => !SAFE_CLASSES.has(item))
  ))) throw new Error('The service returned an unsupported section attribute.');
  const result = document.createElement(node.tagName.toLowerCase());
  if (node.hasAttribute('class')) result.className = node.getAttribute('class');
  [...node.childNodes].forEach((child) => result.append(copySafeNode(child)));
  return result;
}

function renderPage(target, events) {
  if (!Array.isArray(events)) throw new Error('The service returned an invalid event response.');
  const sections = events.filter((event) => event?.type === 'section');
  if (!sections.length) throw new Error('The service returned no page sections.');
  const content = document.createDocumentFragment();
  sections.forEach((section, index) => {
    if (section.index !== index || typeof section.html !== 'string') {
      throw new Error('The service returned an invalid section.');
    }
    const template = document.createElement('template');
    template.innerHTML = section.html;
    [...template.content.childNodes].forEach((node) => {
      content.append(copySafeNode(node));
    });
  });
  target.replaceChildren(content);
}

export default function initMockForYou(main) {
  const section = element('div', '', 'section mock-for-you');
  const heading = element('h1', 'For You');
  const intro = element('p', 'Explore learning recommendations for your interests.');
  const personaInfo = element('p', '', 'mock-for-you-persona');
  const status = element('p', 'Loading personas…', 'mock-for-you-status');
  status.setAttribute('role', 'status');
  const results = element('div', '', 'mock-for-you-results');
  section.append(heading, intro, personaInfo, status, results);
  main.replaceChildren(section);

  let generation = 0;
  let personas = [];
  async function update() {
    generation += 1;
    const current = generation;
    results.replaceChildren();
    const personaId = new URLSearchParams(window.location.search).get('persona') ?? personas[0]?.id;
    const persona = personas.find(({ id }) => id === personaId);
    if (!persona) {
      personaInfo.textContent = '';
      status.textContent = 'Unknown persona in the URL.';
      return;
    }
    personaInfo.textContent = `Learner: ${persona.label}`;
    status.textContent = 'Generating your page…';
    try {
      const response = await request(api(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ personaId, query: '' }),
      });
      if (current !== generation) return;
      renderPage(results, response);
      status.textContent = 'Local catalog matches';
    } catch (error) {
      if (current === generation) status.textContent = cleanDisplayCopy(error.message || 'Unable to load recommendations.');
    }
  }

  window.addEventListener('popstate', () => {
    if (personas.length) update();
  });
  request(api()).then((data) => {
    if (!Array.isArray(data.personas) || !data.personas.length
      || data.personas.some(({ id, label }) => typeof id !== 'string' || typeof label !== 'string')) {
      throw new Error('No personas are available.');
    }
    personas = data.personas;
    update();
  }).catch((error) => {
    status.textContent = cleanDisplayCopy(error.message || 'Could not load personas.');
  });
}
