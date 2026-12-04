import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false, watch: null } });
try {
  const { catalog, initialValues, demoCode, renderDemo } = await server.ssrLoadModule('/src/registry.tsx');
  const { Controls } = await server.ssrLoadModule('/src/App.tsx');
  const input = { ...catalog.components.find(c => c.name === 'Input'), props: [
    { name: 'placeholder', type: 'string', default: null, required: false, description: '' },
    { name: 'disabled', type: 'boolean', default: false, required: false, description: '' },
    { name: 'title', type: 'string', default: '', required: false, description: '' },
  ] };
  const values = initialValues(input);
  assert.equal(Object.hasOwn(values, 'placeholder'), false, 'null without initial must omit the prop');
  assert.equal(values.disabled, false, 'explicit false must survive');
  assert.equal(values.title, '', 'explicit empty string must survive');
  const code = demoCode(input, values);
  assert.doesNotMatch(code, /placeholder=/);
  assert.match(code, /disabled=\{false\}/);
  assert.match(code, /title=\{""\}/);
  const rendered = renderToStaticMarkup(renderDemo(input, values));
  assert.doesNotMatch(rendered, /placeholder=|aria-invalid=/, 'renderer must not reintroduce absent props');
  assert.match(rendered, /title=""/);
  const controls = renderToStaticMarkup(createElement(Controls, { entry: input, values, change() {} }));
  assert.doesNotMatch(controls, /value="undefined"/);
  assert.match(controls, /data-testid="prop-placeholder"[^>]*disabled=""/);
  const explicit = { ...values, placeholder: '' };
  assert.match(demoCode(input, explicit), /placeholder=\{""\}/, 'explicit empty must differ from omission');
  assert.match(renderToStaticMarkup(renderDemo(input, explicit)), /placeholder=""/);
  const button = { ...catalog.components[0], props: [{ name: 'children', type: 'string', default: null, required: false, description: '' }] };
  assert.match(demoCode(button, initialValues(button)), /<Button \/>/);
  assert.doesNotMatch(renderToStaticMarkup(renderDemo(button, initialValues(button))), /undefined/);
  // Docs chrome may not reset native tags in demos or document-body portals.
  const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
  assert.doesNotMatch(css, /@import\s+['"]tailwindcss['"]|preflight\.css/);
  const chrome = css.split('/* Sample-kit-only styles:')[0].replace(/\/\*[\s\S]*?\*\//g, '').replace(/@[^;{}]+;/g, '');
  for (const match of chrome.matchAll(/([^{}]+)\{/g)) {
    const selector = match[1].trim();
    if (selector.startsWith('@') || selector === 'body') continue;
    for (const branch of selector.split(',')) assert.match(branch.trim(), /^\.docs-[\w-]+/, `Unscoped chrome selector: ${branch}`);
  }
  console.log('PASS omitted props, explicit false/empty, rendered/code parity, controls, scoped CSS');
} finally { await server.close(); }
