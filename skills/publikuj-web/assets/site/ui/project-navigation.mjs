import { createElement as h } from 'react';

const links = [
  ['home', 'index.html', 'Přehled'],
  ['pages', 'pages/index.html', 'Stránky'],
  ['docs', 'ui-kit-docs/index.html', 'UI kit'],
];

export function ProjectNavigation({ root, project, section }) {
  return h('header', { className: 'project-header' },
    h('a', { className: 'project-name', href: root + 'index.html' }, project),
    h('nav', { 'aria-label': 'Projekt' },
      links.map(([id, path, title]) => h('a', {
        key: id,
        href: root + path,
        'aria-current': section === id ? 'location' : undefined,
      }, title))),
    h('a', { className: 'project-catalog', href: root + '../index.html' }, 'Všechny projekty'),
  );
}
