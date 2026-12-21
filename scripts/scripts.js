import {
  loadHeader,
  loadFooter,
  decorateIcons,
  decorateSections,
  decorateBlocks,
  decorateTemplateAndTheme,
  waitForFirstImage,
  loadSection,
  loadSections,
  loadCSS,
} from './aem.js';
import prepareAuthoredLearningBlocks from './learning-blocks.js';
import { startPageContextTracking } from './page-context.js';
import { mountDetailRoute } from './detail-pages.js';

export { moveAttributes, moveInstrumentation } from './instrumentation.js';

/**
 * load fonts.css and set a session storage flag
 * @param {string} [codeBasePath] base path to load fonts.css from; defaults to the current
 *   window.hlx.codeBasePath. Pass this explicitly from call sites that run after the header
 *   block may have swapped codeBasePath to the EXL domain (see loadLazy).
 */
async function loadFonts(codeBasePath = window.hlx.codeBasePath) {
  await loadCSS(`${codeBasePath}/styles/fonts.css`);
  try {
    if (!window.location.hostname.includes('localhost')) sessionStorage.setItem('fonts-loaded', 'true');
  } catch (e) {
    // do nothing
  }
}

/**
 * Builds all synthetic blocks in a container element.
 * @param {Element} main The container element
 */
function buildAutoBlocks() {
  try {
    // TODO: add auto block, if needed
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Auto Blocking failed', error);
  }
}

/**
 * Decorates formatted links to style them as buttons.
 * @param {HTMLElement} main The main container element
 */
export function decorateButtons(main) {
  main.querySelectorAll('p a[href]').forEach((a) => {
    a.title = a.title || a.textContent;
    const p = a.closest('p');
    const text = a.textContent.trim();

    // quick structural checks
    if (a.querySelector('img') || p.textContent.trim() !== text) return;

    // skip URL display links
    try {
      if (new URL(a.href).href === new URL(text, window.location).href) return;
    } catch { /* continue */ }

    // require authored formatting for buttonization
    const strong = a.closest('strong');
    const em = a.closest('em');
    if (!strong && !em) return;

    p.className = 'button-wrapper';
    a.className = 'button';
    if (strong && em) { // high-impact call-to-action
      a.classList.add('accent');
      const outer = strong.contains(em) ? strong : em;
      outer.replaceWith(a);
    } else if (strong) {
      a.classList.add('primary');
      strong.replaceWith(a);
    } else {
      a.classList.add('secondary');
      em.replaceWith(a);
    }
  });
}

/**
 * Decorates the main element.
 * @param {Element} main The main element
 */
// eslint-disable-next-line import/prefer-default-export
export function decorateMain(main) {
  decorateIcons(main);
  buildAutoBlocks(main);
  decorateSections(main);
  decorateBlocks(main);
  decorateButtons(main);
}

/**
 * Loads everything needed to get to LCP.
 * @param {Element} doc The container element
 */
async function loadEager(doc) {
  document.documentElement.lang = 'en';
  decorateTemplateAndTheme();
  const main = doc.querySelector('main');
  if (main && ['localhost', '127.0.0.1'].includes(window.location.hostname)) {
    const { isPremiumHubRoute, loadPremiumHubRoute } = await import('./premium-hub-preview.js');
    if (isPremiumHubRoute(window.location)) {
      try {
        await loadPremiumHubRoute(main);
      } catch (error) {
        const notice = doc.createElement('p');
        notice.setAttribute('role', 'alert');
        notice.textContent = `My Hub could not load: ${error.message}`;
        main.prepend(notice);
        main.dataset.premiumState = 'unavailable';
        document.body.classList.add('appear');
        // eslint-disable-next-line no-console
        console.error('[premium-hub]', error);
      }
      return;
    }
  }
  // Synthetic cohort/course routes have no authored page; the local 404 shell hosts one
  // reusable template block whose content is loaded by ID from the backend.
  if (main && window.isErrorPage && ['localhost', '127.0.0.1'].includes(window.location.hostname)) {
    mountDetailRoute(main, window.location.pathname, doc);
  }
  if (main) {
    decorateMain(main);
    document.body.classList.add('appear');
    await prepareAuthoredLearningBlocks(main, { decorateMain });
    // Premium Learning My Hub: apply the compose-plan layout decisions (order/visibility)
    // to the blocks BEFORE they decorate, so each block can read its decision from
    // window.__plHub.decisions during loadSection below. The controller never renders
    // content or calls ALM; block content requests remain disabled.
    if (main.querySelector('.pl-hub')) {
      const local = ['localhost', '127.0.0.1'].includes(window.location.hostname);
      const mockForYou = new URLSearchParams(window.location.search).get('mockForYou') === '1';
      const mockLearnerPage = new URLSearchParams(window.location.search).get('mockLearnerPage') === '1';
      if (local && mockForYou) {
        const { default: initMockForYou } = await import('./mock-for-you.js');
        initMockForYou(main);
        loadCSS(`${window.hlx.codeBasePath}/styles/mock-for-you.css`);
      } else if (local && mockLearnerPage) {
        const { default: initMockLearnerPage } = await import('./mock-learner-page.js');
        await initMockLearnerPage(main, { decorateMain });
      } else {
        const { default: initPlHub } = await import('./pl-layout.js');
        await initPlHub(main);
      }
    }
    await loadSection(main.querySelector('.section'), waitForFirstImage);
  }

  try {
    /* if desktop (proxy for fast connection) or fonts already loaded, load fonts.css */
    if (window.innerWidth >= 900 || sessionStorage.getItem('fonts-loaded')) {
      loadFonts();
    }
  } catch (e) {
    // do nothing
  }
}

/**
 * Loads everything that doesn't need to be delayed.
 * @param {Element} doc The container element
 */
async function loadLazy(doc) {
  const main = doc.querySelector('main');
  await loadSections(main);

  const { hash } = window.location;
  const element = hash ? doc.getElementById(hash.substring(1)) : false;
  if (hash && element) element.scrollIntoView();

  // Capture codeBasePath before loading header/footer: the header block temporarily
  // swaps window.hlx.codeBasePath to the EXL domain while the remote header/footer load
  // (restored once the header's 'header-loaded' event fires). All local sections/blocks
  // have already resolved their own asset paths above, so loading header/footer last
  // guarantees nothing local resolves a path during that swap. Use this captured value
  // below rather than window.hlx.codeBasePath, since it may still be swapped at that point.
  const localCodeBasePath = window.hlx.codeBasePath;

  // loadHeader/loadFooter (aem.js) unconditionally append a new block every time they're
  // called — they have no built-in guard against running twice on the same page (e.g. if
  // loadLazy is ever re-entered). Guard here so a second call can never leave two header/
  // footer blocks (and two <exl-header>/<exl-footer> instances) sitting side by side.
  const headerEl = doc.querySelector('header');
  if (headerEl && !headerEl.querySelector(':scope > .block[data-block-name="header"]')) {
    await loadHeader(headerEl);
  }
  const footerEl = doc.querySelector('footer');
  if (footerEl && !footerEl.querySelector(':scope > .block[data-block-name="footer"]')) {
    await loadFooter(footerEl);
  }

  loadCSS(`${localCodeBasePath}/styles/lazy-styles.css`);
  loadFonts(localCodeBasePath);
}

/**
 * Loads everything that happens a lot later,
 * without impacting the user experience.
 */
function loadDelayed() {
  // eslint-disable-next-line import/no-cycle
  window.setTimeout(() => import('./delayed.js'), 3000);
  // load anything that can be postponed to the latest here
}

async function loadPage() {
  // Guard against scripts.js's top-level side effect running more than once against the
  // same document (e.g. if this module is ever evaluated a second time) — without this,
  // loadEager/loadLazy would re-run and build duplicate header/footer blocks.
  if (window.hlx.pageLoaded) return;
  window.hlx.pageLoaded = true;

  startPageContextTracking(window, document);
  await loadEager(document);
  await loadLazy(document);
  loadDelayed();
}

loadPage();
