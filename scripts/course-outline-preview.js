import prepareEdsBlockAssets from './local-eds-assets.js';
import { parseCourseOutlineEdsSection, MockLearnerPageError } from './mock-learner-page-api.js';
import { COURSE_OUTLINE } from './course-outline-contract.js';
import { LearningContentError, el, requireContent } from './learning-block-utils.js';
import { verifyCourseOutline } from '../blocks/cohort-course-outline/cohort-course-outline.js';
import { startPageContextTracking } from './page-context.js';

const initialized = new WeakMap();

async function prepare(main, dependencies) {
  const doc = main.ownerDocument;
  const eds = dependencies.eds || await import('./aem.js');
  const status = main.querySelector('[data-outline-preview-status]');
  let complete = false;
  let invalid = false;
  try {
    const templates = [...main.querySelectorAll('template[data-outline-example]')];
    requireContent(templates.length > 0 && status, 'The controlled preview examples are missing.');
    const examples = [];
    let validExamples = 0;
    for (let index = 0; index < templates.length; index += 1) {
      const template = templates[index];
      const example = el(doc, 'div');
      example.hidden = true;
      examples.push(example);
      example.dataset.outlineExample = template.dataset.outlineExample;
      example.append(el(doc, 'p', 'learning-notice', template.dataset.outlineExample));
      try {
        // eslint-disable-next-line no-await-in-loop
        const section = await parseCourseOutlineEdsSection(template.innerHTML, doc);
        example.append(section.children[0]);
        validExamples += 1;
      } catch (error) {
        if (!(error instanceof LearningContentError)
          && !(error instanceof MockLearnerPageError)) throw error;
        invalid = true;
        const notice = el(doc, 'p', 'learning-error', 'This synthetic preview example is invalid.');
        notice.setAttribute('role', 'alert');
        example.append(notice);
        // eslint-disable-next-line no-console
        console.warn(`[course-outline-preview] ${error.message}`);
      }
      template.remove();
      main.append(example);
    }
    const decorateMain = (container) => {
      eds.decorateSections(container);
      eds.decorateBlocks(container);
    };
    const assets = await prepareEdsBlockAssets([COURSE_OUTLINE], 'styles/learning-blocks.css', {
      ...dependencies, eds, decorateMain, verifyBlock: verifyCourseOutline,
    });
    decorateMain(main);
    const blocks = [...main.querySelectorAll(`.${COURSE_OUTLINE}`)];
    requireContent(
      blocks.length === validExamples
      && blocks.every((block) => block.dataset.blockName === COURSE_OUTLINE),
      'Every controlled outline must be registered by EDS before decoration.',
    );
    await assets.decorateBlocks(main);
    requireContent(
      blocks.every((block) => verifyCourseOutline(block, { authored: true })),
      'Every controlled outline must finish decoration.',
    );
    await eds.loadSections(main);
    invalid ||= [...main.querySelectorAll(`.${COURSE_OUTLINE}`)].some((block) => block.dataset.learningState === 'invalid');
    complete = true;
    examples.forEach((example) => { example.hidden = false; });
    return assets;
  } finally {
    main.dataset.outlinePreviewState = complete && !invalid ? 'ready' : 'invalid';
    if (status) {
      status.textContent = complete && !invalid
        ? 'Controlled synthetic preview ready. No learner API or provider request.'
        : 'The controlled preview could not be fully validated or loaded.';
    }
    doc.body.classList.add('appear');
  }
}

export default function initializeCourseOutlinePreview(main, dependencies = {}) {
  if (!initialized.has(main)) initialized.set(main, prepare(main, dependencies));
  return initialized.get(main);
}

if (typeof document !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname)) {
  const main = document.querySelector('main[data-course-outline-preview]');
  if (main) {
    startPageContextTracking(window, document);
    initializeCourseOutlinePreview(main);
  }
}
