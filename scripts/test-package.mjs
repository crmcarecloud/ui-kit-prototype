#!/usr/bin/env node
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm, stat } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { validatePlugin } from './validate-plugin.mjs';
import { packagePlugin } from './package-plugin.mjs';

const temp = await mkdtemp(path.join(os.tmpdir(), 'plugin-package-test-'));
const root = path.join(temp, 'source');
const write = async (name, content) => { const target = path.join(root, name); await mkdir(path.dirname(target), { recursive: true }); await writeFile(target, content); };
const json = (name, value) => write(name, JSON.stringify(value));
const manifest = { name: 'example', version: '0.2.0', description: 'Example', icon: './assets/icon.png', logo: './assets/icon.png', extensions: { 'com.openai': { interface: { composerIcon: './assets/icon.png', logo: './assets/icon.png', logoDark: './assets/icon.png' } } } };
try {
  for (const name of ['plugin.json', '.claude-plugin/plugin.json', '.devin-plugin/plugin.json']) await json(name, manifest);
  for (const name of ['.agents/plugins/marketplace.json', '.claude-plugin/marketplace.json']) await json(name, { plugins: [{ name: 'example', source: './' }] });
  await write('assets/icon.png', Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=', 'base64'));
  await write('guide/README.md', '# Guide');
  await write('guide/carecloud/html-prototyp.md', '# HTML');
  await write('README.md', '# Example');
  await write('skills/prototypuj/SKILL.md', '---\nname: prototypuj\ndescription: Test fixture\n---\nUse `../../guide/README.md`.\n');
  await write('skills/postav-ui-kit-docs/SKILL.md', '---\nname: postav-ui-kit-docs\ndescription: Docs fixture\n---\nUse `../prototypuj/SKILL.md`.\n');
  const readableCss = '.fixture {\n  color: red;\n}\n'.repeat(200);
  const readableJs = 'function Button() {}\n'.repeat(1000);
  await write('skills/publikuj-web/SKILL.md', '---\nname: publikuj-web\ndescription: Web fixture\n---\n');
  for (const name of ['project-web.mjs', 'transport.mjs', 'ftps.mjs', 'asset-version.mjs', 'discovery.mjs']) {
    await write(`skills/publikuj-web/${name}`, '// fixture');
  }
  const webAssets = 'skills/publikuj-web/assets/';
  for (const name of ['index.html', 'pages/ukazka.html', 'ui-kit-docs/index.html']) {
    await write(webAssets + 'site/' + name, '<script type="importmap">{"imports":{"react":"https://example.test/react","react-dom/client":"https://example.test/react-dom"}}</script><script type="text/babel">const x = <div />;</script>');
  }
  await write(webAssets + 'carecloud-ui/carecloud.css', readableCss);
  await write(webAssets + 'carecloud-ui/carecloud.mjs', readableJs);
  await json(webAssets + 'carecloud-ui/exports.json', ['Button']);
  const docs = 'skills/postav-ui-kit-docs/assets/docs-template/';
  await json(docs + 'package.json', { scripts: { dev: 'vite', build: 'vite build' } });
  for (const name of ['index.html', 'vite.config.ts', 'src/main.tsx']) await write(docs + name, '// fixture');
  assert.equal((await validatePlugin(root)).valid, true);
  await rm(path.join(root, 'plugin.json'));
  assert.match((await validatePlugin(root)).errors.join('\n'), /plugin\.json/);
  const missingOutput = path.join(temp, 'invalid-output');
  await assert.rejects(packagePlugin(missingOutput, root), /Source validation/);
  await assert.rejects(stat(missingOutput), { code: 'ENOENT' });
  await json('plugin.json', manifest);
  const icon = await readFile(path.join(root, 'assets/icon.png'));
  await rm(path.join(root, 'assets/icon.png'));
  assert.equal((await validatePlugin(root)).valid, false);
  await write('assets/icon.png', icon);
  const skill = await readFile(path.join(root, 'skills/prototypuj/SKILL.md'), 'utf8');
  await write('skills/prototypuj/SKILL.md', skill + '\nSee `../missing/SKILL.md`.');
  assert.match((await validatePlugin(root)).errors.join('\n'), /broken reference/);
  await write('skills/prototypuj/SKILL.md', skill);
  await json('.devin-plugin/plugin.json', { ...manifest, version: '9.0.0' });
  assert.match((await validatePlugin(root)).errors.join('\n'), /version differs/);
  await json('.devin-plugin/plugin.json', manifest);
  for (const name of ['node_modules', 'dist', '.git', '.idea', 'runtime']) {
    await write(`${name}/excluded`, 'no');
    await write(`${docs}${name}/excluded`, 'no');
  }
  const output = path.join(temp, 'distribution');
  await packagePlugin(output, root);
  assert.equal((await validatePlugin(output)).valid, true);
  for (const name of ['node_modules', 'dist', '.git', '.idea', 'runtime']) {
    await assert.rejects(stat(path.join(output, name)), { code: 'ENOENT' });
    await assert.rejects(stat(path.join(output, docs, name)), { code: 'ENOENT' });
  }
  await assert.rejects(packagePlugin(output, root), /already exists/);
  assert.equal((await readFile(path.join(output, 'plugin.json'), 'utf8')), JSON.stringify(manifest));
  const empty = path.join(temp, 'empty'); await mkdir(empty);
  await assert.rejects(packagePlugin(empty, root), /already exists/);
  await assert.rejects(packagePlugin(path.join(root, 'output'), root), /outside/);
  console.log('PASS: complete package, validation mutations, exclusions, preserved destinations and failed-source cleanup');
} finally { await rm(temp, { recursive: true, force: true }); }
