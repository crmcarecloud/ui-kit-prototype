import { createElement as h } from 'react';

export function StatusLabel({ ready = false }) {
  return h('span', { className: 'project-status', 'data-ready': ready },
    ready ? 'Připraveno' : 'Rozpracováno',
  );
}
