export default async function loadExlShell(block, {
  name, origin, options, importModule = (url) => import(url),
}) {
  const view = block.ownerDocument.defaultView;
  view.hlx = view.hlx || {};
  view.hlx.DO_NOT_LOAD_PAGE = true;
  const previous = view.hlx.codeBasePath || '';
  const eventName = `${name}-loaded`;
  let onLoaded;
  let timeout;
  try {
    const remote = await importModule(`${origin}/blocks/${name}/${name}.js`);
    if (typeof remote.default !== 'function') throw new Error(`The EXL ${name} decorator is unavailable.`);
    view.hlx.codeBasePath = origin;
    // Remote decorators resolve before their component finishes reading asset paths.
    const loaded = new Promise((resolve, reject) => {
      onLoaded = ({ target }) => {
        if (target?.localName === `exl-${name}` && target.parentElement === block) {
          resolve(target);
        }
      };
      block.addEventListener(eventName, onLoaded, true);
      timeout = view.setTimeout(() => reject(new Error(`The EXL ${name} loading lifecycle timed out.`)), 15000);
    });
    const [, component] = await Promise.all([
      remote.default(block, options),
      loaded,
    ]);
    return component;
  } finally {
    if (onLoaded) block.removeEventListener(eventName, onLoaded, true);
    view.clearTimeout(timeout);
    view.hlx.codeBasePath = previous;
  }
}
