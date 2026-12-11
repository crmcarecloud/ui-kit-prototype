#!/usr/bin/env node
import { readFile, readdir, stat, lstat } from 'node:fs/promises';
import { realpathSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { diffGuide } from './sync-guide.mjs';

export const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export async function validatePlugin(root = packageRoot) {
  root = path.resolve(root);
  const errors = [];
  const fail = message => errors.push(message);
  async function file(relative) {
    try {
      const full = path.resolve(root, relative);
      if (full !== root && !full.startsWith(root + path.sep)) throw new Error('path outside plugin');
      const info = await lstat(full);
      if (!info.isFile()) throw new Error('not a regular file');
      return await readFile(full);
    } catch (error) { fail(`${relative}: ${error.message}`); return null; }
  }
  async function json(relative) {
    const bytes = await file(relative);
    if (!bytes) return null;
    try { return JSON.parse(bytes); } catch (error) { fail(`${relative}: invalid JSON (${error.message})`); return null; }
  }
  const manifestPaths = ['plugin.json', '.claude-plugin/plugin.json', '.devin-plugin/plugin.json'];
  const manifests = [];
  for (const name of manifestPaths) manifests.push(await json(name));
  const primary = manifests[0];
  for (let i = 0; i < manifests.length; i++) {
    const m = manifests[i];
    if (!m) continue;
    if (!m.name || !m.description || !/^\d+\.\d+\.\d+(?:[-+][\w.-]+)?$/.test(m.version ?? '')) fail(`${manifestPaths[i]}: missing name, description or valid version`);
    if (primary && (m.name !== primary.name || m.version !== primary.version)) fail(`${manifestPaths[i]}: name/version differs from plugin.json`);
  }
  // package.json není součást distribuce; ve zdrojovém repozitáři musí mít stejnou verzi.
  const pkg = await readFile(path.join(root, 'package.json'), 'utf8').then(JSON.parse, () => null);
  if (pkg && primary && pkg.version !== primary.version) fail('package.json: version differs from plugin.json');
  for (const name of ['.agents/plugins/marketplace.json', '.claude-plugin/marketplace.json']) {
    const m = await json(name);
    if (m && !m.plugins?.some(p => p.name === primary?.name && (p.source === './' || (p.source?.source === 'local' && p.source.path === './')))) fail(`${name}: missing local root plugin entry`);
  }
  const ui = primary?.extensions?.['com.openai']?.interface;
  const icons = [ui?.composerIcon, ui?.logo, ui?.logoDark, manifests[1]?.icon, manifests[2]?.logo];
  if (icons.some(value => typeof value !== 'string' || !value.startsWith('./'))) fail('Manifests must declare local icon/logo paths');
  for (const icon of new Set(icons.filter(value => typeof value === 'string'))) {
    const bytes = await file(icon);
    if (!bytes) continue;
    const signature = Buffer.from([137,80,78,71,13,10,26,10]);
    if (bytes.length < 33 || !bytes.subarray(0,8).equals(signature) || bytes.toString('ascii',12,16) !== 'IHDR') fail(`${icon}: not a PNG image`);
    else if (!bytes.readUInt32BE(16) || bytes.readUInt32BE(16) !== bytes.readUInt32BE(20)) fail(`${icon}: PNG must be square and nonempty`);
  }
  let skills = [];
  try { skills = (await readdir(path.join(root, 'skills'), { withFileTypes: true })).filter(item => item.isDirectory()); }
  catch (error) { fail(`skills: ${error.message}`); }
  if (!skills.length) fail('No skills found');
  for (const entry of skills) {
    const relative = `skills/${entry.name}/SKILL.md`;
    const bytes = await file(relative);
    if (!bytes) continue;
    const text = bytes.toString();
    const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1];
    // The distributed skills use plain or quoted single-line YAML scalars.
    // Fail explicitly on folded/multiline scalars instead of silently misreading them.
    const scalar = key => {
      let value = fm?.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'))?.[1]?.trim();
      if (value?.startsWith('"')) { try { value = JSON.parse(value); } catch { return ''; } }
      else if (value?.startsWith("'")) value = value.endsWith("'") ? value.slice(1,-1).replaceAll("''", "'") : '';
      return value === '|' || value === '>' ? '' : value;
    };
    if (!fm || scalar('name') !== entry.name || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(scalar('name') ?? '') || !scalar('description')) fail(`${relative}: invalid name/description frontmatter (use single-line scalars)`);
    // Check concrete relative references, both inline code and Markdown links.
    const refs = new Set([...text.matchAll(/(?:`|\]\()((?:\.\.\/|\.\/|assets\/)[^`\s)]+)(?:`|\))/g)].map(m => m[1].split('#')[0]));
    for (const ref of refs) {
      if (/[<>*{}]/.test(ref)) continue; // documented output patterns, not concrete files
      const target = path.resolve(root, 'skills', entry.name, ref);
      if (!target.startsWith(root + path.sep)) { fail(`${relative}: reference outside plugin: ${ref}`); continue; }
      try { await stat(target); } catch { fail(`${relative}: broken reference ${ref}`); }
    }
  }
  const projectAssets = 'skills/publikuj-web/assets';
  for (const name of ['project-web.mjs', 'transport.mjs', 'ftps.mjs', 'asset-version.mjs', 'discovery.mjs']) {
    await file(`skills/publikuj-web/${name}`);
  }
  for (const name of ['index.html', 'pages/ukazka.html', 'ui-kit-docs/index.html']) {
    const html = (await file(`${projectAssets}/site/${name}`))?.toString();
    if (!html) continue;
    const map = html.match(/<script\b[^>]*type=["']importmap["'][^>]*>([\s\S]*?)<\/script>/i)?.[1];
    try {
      const imports = JSON.parse(map ?? '').imports;
      if (!imports?.react || !imports?.['react-dom/client']) throw new Error('missing React imports');
    } catch (error) { fail(`${name}: invalid importmap (${error.message})`); }
    if (!/<script\b[^>]*type=["']text\/babel["']/i.test(html)) fail(`${name}: missing live JSX script`);
  }
  const kitCss = (await file(`${projectAssets}/carecloud-ui/carecloud.css`))?.toString() ?? '';
  const uiModule = (await file(`${projectAssets}/carecloud-ui/carecloud.mjs`))?.toString() ?? '';
  if (kitCss.split('\n').length < 500) fail('carecloud.css: kit CSS must remain readable/unminified');
  if (uiModule.split('\n').length < 1000) fail('carecloud.mjs: UI module must remain readable/unminified');
  if (!/function\s+Button|__name\([^,]+,\s*["']Button["']\)/.test(uiModule)) fail('carecloud.mjs: UI module must preserve component names');
  const exports = await json(`${projectAssets}/carecloud-ui/exports.json`);
  if (!Array.isArray(exports) || !exports.length || exports.some(x => typeof x !== 'string' || !x)) fail('exports.json: expected nonempty array of export names');
  const docs = 'skills/postav-ui-kit-docs/assets/docs-template';
  for (const name of ['index.html', 'vite.config.ts', 'src/main.tsx']) await file(`${docs}/${name}`);
  const docsPackage = await json(`${docs}/package.json`);
  if (docsPackage && (!docsPackage.scripts?.dev || !docsPackage.scripts?.build)) fail('docs-template/package.json: missing dev/build scripts');
  await file('README.md');
  await file('guide/README.md');
  await file('guide/carecloud/html-prototyp.md');
  // Kopie CareCloud guide se musí shodovat se zdrojem pravdy, je-li dostupný
  // (monorepo). V samostatné distribuci se kontrola přeskočí.
  const guide = diffGuide(root);
  if (guide) {
    for (const name of guide.missing) fail(`guide/carecloud/${name}: chybí oproti zdroji pravdy (npm run sync-guide)`);
    for (const name of guide.changed) fail(`guide/carecloud/${name}: liší se od zdroje pravdy (npm run sync-guide)`);
    for (const name of guide.stale) fail(`guide/carecloud/${name}: nemá protějšek ve zdroji pravdy`);
  }
  return { valid: errors.length === 0, errors, skillCount: skills.length, version: primary?.version };
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await validatePlugin(process.argv[2]);
  if (!result.valid) { console.error(result.errors.join('\n')); process.exitCode = 1; }
  else console.log(`Plugin ${result.version}: ${result.skillCount} skills validated.`);
}
