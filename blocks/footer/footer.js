import getEnvConfig from '../../scripts/utils/env-config.js';
import loadExlShell from '../../scripts/utils/exl-shell.js';

const envConfig = getEnvConfig();

/**
 * Load and decorate the remote EXL footer
 */
async function loadExlFooter(footer) {
  if (!footer) throw new Error('Footer element not found');

  await loadExlShell(footer, {
    name: 'footer',
    origin: envConfig.exlDomain,
    options: {
      lang: document.documentElement.lang || 'en',
    },
  });
}

/**
 * loads and decorates the block
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  await loadExlFooter(block);
}
