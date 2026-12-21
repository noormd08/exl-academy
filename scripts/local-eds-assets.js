/**
 * Resolves all supported local assets before the shell starts. Later selections use these
 * module references, never the shell-mutated window.hlx.codeBasePath.
 */
export default async function prepareEdsBlockAssets(blockNames, stylesheet, dependencies = {}) {
  if (!Array.isArray(blockNames) || !blockNames.length
      || new Set(blockNames).size !== blockNames.length
      || !blockNames.every((name) => /^[a-z]+(?:-[a-z]+)*$/.test(name))) {
    throw new Error('Invalid local EDS block inventory.');
  }
  const eds = dependencies.eds || await import('./aem.js');
  const { decorateMain } = dependencies;
  if (typeof decorateMain !== 'function') throw new Error('The page EDS decorator is required.');
  const importBlock = dependencies.importBlock || ((name) => (
    import(new URL(`../blocks/${name}/${name}.js`, import.meta.url).href)
  ));
  const localBase = new URL('../', import.meta.url);
  async function loadLocalCss(path) {
    const { href } = new URL(path, localBase);
    try {
      await eds.loadCSS(href);
    } catch (error) {
      // The framework retains failed links; remove only this controlled URL to allow retry.
      if (typeof document !== 'undefined') document.querySelector(`head > link[href="${href}"]`)?.remove();
      throw error;
    }
  }
  const stylesheets = Array.isArray(stylesheet) ? stylesheet : [stylesheet];
  await Promise.all(stylesheets.map(loadLocalCss));
  const modules = new Map(await Promise.all(blockNames.map(async (name) => {
    const [module] = await Promise.all([
      importBlock(name),
      loadLocalCss(`blocks/${name}/${name}.css`),
    ]);
    if (name !== 'hero' && typeof module.default !== 'function') {
      throw new Error('A local EDS decorator is unavailable.');
    }
    return [name, module];
  })));
  const decorated = new WeakSet();
  function verifyResult(block, authored) {
    if (dependencies.verifyBlock && !dependencies.verifyBlock(block, { authored })) {
      throw new Error('Local EDS decoration did not complete.');
    }
  }
  async function decorateBlock(block, authored = false) {
    const name = block.dataset.blockName;
    const module = modules.get(name);
    if (!module) throw new Error('Unsupported local EDS block.');
    if (decorated.has(block)) {
      verifyResult(block, authored);
      return;
    }
    const rowCount = block.children.length;
    block.dataset.blockStatus = 'loading';
    if (module.default) {
      if (name === 'suggested-cohorts' && dependencies.decorateSuggestedCohorts) {
        await dependencies.decorateSuggestedCohorts(module, block);
      } else await module.default(block);
    }
    if (name === 'cards' && block.querySelectorAll(':scope > ul > li').length !== rowCount) {
      throw new Error('Cards decoration did not complete.');
    }
    if (name === 'columns' && !block.classList.contains('columns-3-cols')) {
      throw new Error('Columns decoration did not complete.');
    }
    verifyResult(block, authored);
    decorated.add(block);
    block.dataset.blockStatus = 'loaded';
  }
  return {
    dispose(container) {
      [...container.querySelectorAll('div.block')].forEach((block) => {
        modules.get(block.dataset.blockName)?.dispose?.(block);
      });
    },
    async decorateBlocks(container) {
      const blocks = [...container.querySelectorAll('div.block')]
        .filter((block) => modules.has(block.dataset.blockName));
      for (let index = 0; index < blocks.length; index += 1) {
        // eslint-disable-next-line no-await-in-loop
        await decorateBlock(blocks[index], true);
      }
    },
    async decorate(staging) {
      decorateMain(staging);
      const sections = [...staging.querySelectorAll(':scope > div.section')];
      for (let index = 0; index < sections.length; index += 1) {
        const section = sections[index];
        const blocks = [...section.querySelectorAll('div.block')];
        if (blocks.length !== 1) throw new Error('Invalid registered EDS section.');
        const [block] = blocks;
        // Use retained local references even after the shell changes codeBasePath.
        // eslint-disable-next-line no-await-in-loop
        await decorateBlock(block);
        // The framework manages section readiness; already-loaded blocks are not redecorated.
        // eslint-disable-next-line no-await-in-loop
        await eds.loadSection(section);
      }
    },
  };
}
