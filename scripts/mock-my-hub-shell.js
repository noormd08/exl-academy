import { el } from './learning-block-utils.js';

const STATIC_ITEMS = ['My Learning', 'My Achievements', 'Premium Search', 'Instructor View', 'Help Center'];
let navigationNumber = 0;

function navigation(doc, view) {
  const nav = el(doc, 'nav', 'mock-my-hub-navigation');
  nav.setAttribute('aria-label', 'Your Learning navigation');
  const list = el(doc, 'ul');
  const current = el(doc, 'a', 'mock-my-hub-current', 'Your Learning');
  current.setAttribute('href', view.location.href);
  current.setAttribute('aria-current', 'page');
  current.addEventListener('click', () => current.setAttribute('href', view.location.href));
  const active = el(doc, 'li');
  active.append(current);
  list.append(active);
  STATIC_ITEMS.forEach((label) => {
    const item = el(doc, 'li');
    item.append(el(doc, 'span', 'mock-my-hub-static', label));
    list.append(item);
  });
  nav.append(list, el(
    doc,
    'p',
    'mock-my-hub-navigation-notice',
    'Other sections are not available in this demo.',
  ));
  return { nav, current };
}

/** Owned demo navigation only; learner content continues through the existing EDS adapter. */
export default function createMockMyHubShell(doc, view) {
  const root = el(doc, 'div', 'mock-my-hub-shell');
  const sidebar = el(doc, 'aside', 'mock-my-hub-sidebar');
  const desktop = navigation(doc, view);
  const sidebarContent = el(doc, 'div', 'mock-my-hub-sidebar-content');
  sidebarContent.append(el(doc, 'p', 'mock-my-hub-title', 'Your Learning'), desktop.nav);
  sidebar.append(sidebarContent);

  const content = el(doc, 'div', 'mock-my-hub-content');
  const band = el(doc, 'div', 'mock-my-hub-navigation-band');
  const toggle = el(doc, 'button', 'button secondary', 'Navigation');
  toggle.type = 'button';
  toggle.setAttribute('aria-haspopup', 'dialog');
  toggle.setAttribute('aria-expanded', 'false');
  band.append(toggle, el(doc, 'span', 'mock-my-hub-active-label', 'Your Learning'));
  content.append(band);

  navigationNumber += 1;
  const dialog = el(doc, 'dialog', 'mock-my-hub-drawer');
  dialog.id = `mock-my-hub-navigation-${navigationNumber}`;
  const title = el(doc, 'h2', '', 'Your Learning navigation');
  title.id = `${dialog.id}-title`;
  dialog.setAttribute('aria-labelledby', title.id);
  toggle.setAttribute('aria-controls', dialog.id);
  const close = el(doc, 'button', 'button secondary', 'Close');
  close.type = 'button';
  const drawerHeading = el(doc, 'div', 'mock-my-hub-drawer-heading');
  drawerHeading.append(title, close);
  const drawerNavigation = navigation(doc, view);
  dialog.append(drawerHeading, drawerNavigation.nav);
  root.append(sidebar, content, dialog);

  const desktopWidth = view.matchMedia('(min-width: 900px)');
  toggle.addEventListener('click', () => {
    if (dialog.open) return;
    dialog.showModal();
    toggle.setAttribute('aria-expanded', 'true');
    close.focus();
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      dialog.close();
      return;
    }
    if (event.key !== 'Tab' || !dialog.open) return;
    const active = doc.activeElement;
    const first = close;
    const last = drawerNavigation.current;
    if ((event.shiftKey && (active === first || active === dialog))
      || (!event.shiftKey && (active === last || active === dialog))) {
      event.preventDefault();
      event.stopPropagation();
      (event.shiftKey ? last : first).focus();
    }
  });
  dialog.addEventListener('close', () => {
    toggle.setAttribute('aria-expanded', 'false');
    (desktopWidth.matches ? desktop.current : toggle).focus();
  });
  desktopWidth.addEventListener('change', () => {
    if (desktopWidth.matches && dialog.open) dialog.close();
  });

  const header = doc.body?.querySelector(':scope > header');
  if (header) {
    const updateHeaderOffset = () => root.style.setProperty(
      '--mock-my-hub-header-offset',
      `${header.getBoundingClientRect().height}px`,
    );
    updateHeaderOffset();
    if (typeof view.ResizeObserver === 'function') {
      new view.ResizeObserver(updateHeaderOffset).observe(header);
    } else {
      view.addEventListener('resize', updateHeaderOffset);
    }
  }
  return { root, content };
}
