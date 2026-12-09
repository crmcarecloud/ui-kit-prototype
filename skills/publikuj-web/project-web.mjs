#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { hosting } from './ftps.mjs';
import { cp, lstat, mkdir, mkdtemp, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import path from 'node:path';
import { keychainService, verifyHostingRoot, publishCatalog, publishProject, pullProject, readCatalog, validateSftpConfig, withPublishLock } from './transport.mjs';

const site = new URL('./assets/site/', import.meta.url);
const kit = new URL('../prototypuj/assets/', import.meta.url);
const readText = file => readFile(file, 'utf8');
const readJson = async file => JSON.parse(await readText(file));
const projectFile = dir => path.join(dir, 'project.json');
const revisionFile = dir => path.join(dir, '.carecloud-revision');
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const generated = '<!-- Generuje project-web.mjs -->';
const escape = text => text.replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

function validateProject({ slug, title }) {
  if (typeof slug !== 'string' || !slugPattern.test(slug) || slug.length > 64 || slug === 'index') {
    throw new Error('Slug projektu musí mít nejvýše 64 znaků a obsahovat pouze malá písmena, číslice a oddělovací pomlčky. Slug index je vyhrazený.');
  }
  if (typeof title !== 'string' || !title.trim() || title.length > 120 || /[\x00-\x1f]/.test(title)) {
    throw new Error('Zadej název projektu o délce 1 až 120 znaků bez řídicích znaků.');
  }
  return { slug, title };
}

function extract(html, pattern, label) {
  const match = html.match(pattern);
  if (!match?.[1]?.trim()) throw new Error(`Distribuovaný kit postrádá ${label}.`);
  return match[1].trim() + '\n';
}

async function init(dir, project) {
  const source = await readText(new URL('prototyp.html', kit));
  const module = extract(source, /<script type="module">([\s\S]*?)<\/script>/, 'modul');
  const css = extract(source, /<style>([\s\S]*?)<\/style>/, 'CSS');
  await mkdir(dir);
  try {
    await cp(site, dir, { recursive: true });
    const pages = await readdir(path.join(dir, 'pages'));
    for (const relative of ['index.html', 'ui-kit-docs/index.html', ...pages.filter(name => name.endsWith('.html')).map(name => `pages/${name}`)]) {
      const file = path.join(dir, relative);
      const html = await readText(file);
      await writeFile(file, html.replaceAll('__PROJECT_TITLE__', () => escape(project.title)));
    }
    await writeFile(path.join(dir, 'ui/carecloud.mjs'), module.replace(/^globalThis\.CCUI = src_exports;\r?\n/m, ''));
    await writeFile(path.join(dir, 'ui/carecloud.css'), css);
    await cp(new URL('exports.json', kit), path.join(dir, 'ui/exports.json'));
    await writeFile(projectFile(dir), JSON.stringify(project, null, 2) + '\n');
    await prepare(dir);
  } catch (error) {
    await rm(dir, { recursive: true, force: true });
    throw error;
  }
}

function listing(title, links, home = '') {
  const items = links.map(([href, label]) => `        <li><a href="${escape(href)}">${escape(label)}</a></li>`).join('\n');
  return `<!doctype html>
${generated}
<html lang="cs">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escape(title)}</title>
    <style>
      body { max-width: 46rem; margin: 3rem auto; padding: 0 1.25rem; font: 1rem/1.6 system-ui, sans-serif; color: #172338; background: #f7f9fc; }
      a { color: #254c9a; }
      nav { display: flex; flex-wrap: wrap; gap: 1rem; }
      li { margin-block: .55rem; }
    </style>
  </head>
  <body>
    <main>
      ${home}
      <h1>${escape(title)}</h1>
${items ? `      <ul>\n${items}\n      </ul>` : '      <p>Zatím tu nejsou žádné stránky.</p>'}
    </main>
  </body>
</html>
`;
}

async function prepare(dir) {
  const project = validateProject(await readJson(projectFile(dir)));
  const pagesDir = path.join(dir, 'pages');
  const entries = await readdir(pagesDir, { withFileTypes: true });
  const links = entries
    .filter(entry => entry.isFile() && entry.name !== 'index.html' && entry.name.endsWith('.html'))
    .map(entry => {
      const slug = entry.name.slice(0, -5);
      if (!slugPattern.test(slug)) throw new Error(`Použij pomlčkový slug stránky: ${entry.name}`);
      return [`./${entry.name}`, slug.replaceAll('-', ' ')];
    })
    .sort((a, b) => a[1].localeCompare(b[1], 'cs'));
  const index = path.join(pagesDir, 'index.html');
  try {
    if (!(await lstat(index)).isFile() || !(await readText(index)).includes(generated)) {
      throw new Error(`Existující ${index} není generovaný rozcestník.`);
    }
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  const navigation = [
    '<nav aria-label="Projekt">',
    '<a href="../index.html">Přehled</a>',
    '<a href="../ui-kit-docs/index.html">UI kit</a>',
    '</nav>',
  ].join(' ');
  await writeFile(index, listing(`Stránky projektu ${project.title}`, links, navigation));
  return project;
}

function configPath() {
  return process.env.CARECLOUD_WEB_CONFIG || path.join(homedir(), '.config/carecloud-project-web/config.json');
}

async function requireConfig() {
  try {
    return await readJson(configPath());
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    if (!process.env.CARECLOUD_WEB_CONFIG) return hosting;
    throw new Error('Pro stažení pracovní kopie nebo publikování nastav SFTP příkazem configure. Publikované stránky jsou dostupné přes HTTPS.');
  }
}

async function configure(host, user, remoteRoot, port, protocol = 'sftp') {
  port ??= protocol === 'ftps' ? '21' : '22';
  const settings = { host, user, remoteRoot, port: /^\d+$/.test(port) ? Number(port) : NaN };
  if (protocol !== 'sftp') Object.assign(settings, { protocol, auth: 'password' });
  validateSftpConfig(settings);
  const config = configPath();
  await mkdir(path.dirname(config), { recursive: true, mode: 0o700 });
  await writeFile(config, JSON.stringify(settings, null, 2) + '\n', {
    flag: 'wx', mode: 0o600,
  });
  return config;
}

async function savePassword() {
  const config = await requireConfig();
  validateSftpConfig(config);
  if (process.platform !== 'darwin' || !process.stdin.isTTY) {
    throw new Error('Příkaz password spusť v terminálu na macOS. Klíčenka se zeptá na heslo bez zobrazení znaků.');
  }
  const result = spawnSync('/usr/bin/security', [
    'add-generic-password', '-U', '-a', config.user, '-s', keychainService(config), '-w',
  ], { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error('Uložení hesla do klíčenky se nepodařilo.');

  if (config === hosting) return 'Heslo FTPS je uložené v klíčence macOS.';

  const target = configPath();
  const staging = await mkdtemp(path.join(path.dirname(target), '.carecloud-config-'));
  try {
    const file = path.join(staging, 'config.json');
    await writeFile(file, JSON.stringify({ ...config, auth: 'password' }, null, 2) + '\n', { mode: 0o600 });
    await rename(file, target);
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
  return 'Heslo je uložené v klíčence macOS.';
}

async function expectedRevision(dir) {
  try {
    return (await readText(revisionFile(dir))).trim();
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return null;
  }
}

async function publish(dir) {
  const config = await requireConfig();
  const project = await prepare(dir);
  const revision = await expectedRevision(dir);
  const staging = await mkdtemp(path.join(tmpdir(), 'carecloud-catalog-'));
  try {
    if (config.publicUrl) await verifyHostingRoot(config);
    await withPublishLock(config, async () => {
      const rawCatalog = await readCatalog(config);
      const entries = rawCatalog === null ? [] : JSON.parse(rawCatalog).map(validateProject);
      const projects = entries.filter(entry => entry.slug !== project.slug);
      projects.push(project);
      projects.sort((a, b) => a.title.localeCompare(b.title, 'cs') || a.slug.localeCompare(b.slug));

      const json = path.join(staging, 'projects.json');
      const index = path.join(staging, 'index.html');
      await writeFile(json, JSON.stringify(projects, null, 2) + '\n');
      await writeFile(index, listing('UI projekty', projects.map(({ slug, title }) => [`./${slug}/index.html`, title])));
      const next = await publishProject(config, dir, project.slug, revision);
      await writeFile(revisionFile(dir), next + '\n', { mode: 0o600 });
      await publishCatalog(config, json, 'projects.json');
      await publishCatalog(config, index);
    });
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
  const relative = `${project.slug}/index.html`;
  return `Publikováno: ${config.publicUrl ? new URL(relative, config.publicUrl).href : '/' + relative}`;
}

const commands = {
  configure: { args: 'HOST USER /REMOTE/ROOT [PORT] [sftp|ftps]', min: 3, max: 5, run: configure },
  password: { args: '', min: 0, max: 0, run: savePassword },
  init: { args: 'SLOŽKA SLUG "NÁZEV"', min: 3, max: 3, run: async (folder, slug, title) => {
    const dir = path.resolve(folder);
    await init(dir, validateProject({ slug, title }));
    return dir;
  } },
  prepare: { args: 'SLOŽKA', min: 1, max: 1, run: async folder => (await prepare(path.resolve(folder))).slug },
  pull: { args: 'SLUG NOVÁ-SLOŽKA', min: 2, max: 2, run: async (slug, folder) => {
    validateProject({ slug, title: slug });
    const dir = path.resolve(folder);
    const revision = await pullProject(await requireConfig(), dir, slug);
    const project = validateProject(await readJson(projectFile(dir)));
    if (project.slug !== slug) throw new Error('Stažený manifest patří jinému projektu.');
    await writeFile(revisionFile(dir), revision + '\n', { mode: 0o600 });
    return dir;
  } },
  publish: { args: 'SLOŽKA', min: 1, max: 1, run: folder => publish(path.resolve(folder)) },
};

async function main([command, ...args]) {
  const entry = Object.hasOwn(commands, command) && commands[command];
  if (!entry || args.length < entry.min || args.length > entry.max) {
    console.error(Object.entries(commands).map(([name, value]) => `node project-web.mjs ${name} ${value.args}`).join('\n'));
    process.exitCode = command === '--help' ? 0 : 1;
    return;
  }
  console.log(await entry.run(...args));
}

await main(process.argv.slice(2)).catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
