import { el } from './learning-block-utils.js';

const STATIC_ITEMS = ['My Learning', 'My Achievements', 'Premium Search', 'Instructor View', 'Help Center'];

function profile(doc) {
  const root = el(doc, 'div', 'mock-my-hub-profile');
  const avatar = el(doc, 'span', 'mock-my-hub-avatar', 'Y');
  avatar.setAttribute('aria-hidden', 'true');
  const text = el(doc, 'div');
  const greeting = el(doc, 'p', 'mock-my-hub-greeting', 'Your Learning');
  text.append(greeting);
  root.append(avatar, text);
  return {
    root,
    update(heading = 'Your Learning') {
      greeting.textContent = heading;
      avatar.textContent = heading.replace(/^Welcome, /, '').slice(0, 1).toUpperCase();
    },
  };
}

function navigation(doc, view) {
  const nav = el(doc, 'nav', 'mock-my-hub-navigation');
  nav.setAttribute('aria-label', 'Your Learning navigation');
  const list = el(doc, 'ul');
  const current = el(doc, 'a', 'mock-my-hub-current', 'Your Learning');
  current.setAttribute('href', view.location.href);
  current.setAttribute('aria-current', 'page');
  const premiumIcon = el(doc, 'img', 'mock-my-hub-premium-icon');
  premiumIcon.setAttribute('src', '/icons/premium-icon.svg');
  premiumIcon.setAttribute('alt', '');
  premiumIcon.setAttribute('aria-hidden', 'true');
  premiumIcon.setAttribute('width', '20');
  premiumIcon.setAttribute('height', '20');
  current.append(premiumIcon);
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
    'Other sections are unavailable.',
  ));
  return { nav, current };
}

/** Owned demo navigation only; learner content continues through the existing EDS adapter. */
export default function createMockMyHubShell(doc, view) {
  const root = el(doc, 'div', 'mock-my-hub-shell');
  const sidebar = el(doc, 'aside', 'mock-my-hub-sidebar');
  const desktop = navigation(doc, view);
  const desktopProfile = profile(doc);
  const sidebarContent = el(doc, 'div', 'mock-my-hub-sidebar-content');
  sidebarContent.append(desktopProfile.root, desktop.nav);
  sidebar.append(sidebarContent);

  const content = el(doc, 'div', 'mock-my-hub-content');
  root.append(sidebar, content);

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
  return {
    root,
    content,
    setGreeting(heading) {
      desktopProfile.update(heading);
    },
  };
}
