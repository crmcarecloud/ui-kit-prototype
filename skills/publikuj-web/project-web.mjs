#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { versionProjectAssets } from './asset-version.mjs';
import { createInterface } from 'node:readline/promises';
import { discoverProjects, slugPattern, validateProject } from './discovery.mjs';
import { cp, lstat, mkdir, mkdtemp, readFile, readdir, rename, rm, rmdir, writeFile } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import path from 'node:path';
import { compareProjectFiles, keychainService, verifyHostingRoot, publishCatalog, publishProject, pullProject, readCatalog, recoverProject, validateSftpConfig, withPublishLock } from './transport.mjs';

const publicUrl = 'https://ui-kits.jakubpexa.cz/';
const site = new URL('./assets/site/', import.meta.url);
const kit = new URL('./assets/carecloud-ui/', import.meta.url);
const readText = file => readFile(file, 'utf8');
const readJson = async file => JSON.parse(await readText(file));
const projectFile = dir => path.join(dir, 'project.json');
const revisionFile = dir => path.join(dir, '.carecloud-revision');
const generated = '<!-- Generuje project-web.mjs -->';
const escape = text => text.replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

async function init(dir, project) {
  await mkdir(dir);
  try {
    await cp(site, dir, { recursive: true });
    const pages = await readdir(path.join(dir, 'pages'));
    for (const relative of ['index.html', 'ui-kit-docs/index.html', ...pages.filter(name => name.endsWith('.html')).map(name => `pages/${name}`)]) {
      const file = path.join(dir, relative);
      const html = await readText(file);
      await writeFile(file, html.replaceAll('__PROJECT_TITLE__', () => escape(project.title)));
    }
    await cp(kit, path.join(dir, 'ui'), { recursive: true });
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
  await versionProjectAssets(dir, project.slug);
  await writeFile(index, listing(`Stránky projektu ${project.title}`, links, navigation));
  return project;
}

function configPath() {
  return process.env.CARECLOUD_WEB_CONFIG || path.join(homedir(), '.config/carecloud-project-web/config.json');
}

async function requireConfig() {
  try {
    const config = await readJson(configPath());
    // The local OpenSSH integration fixture is the only non-FTPS CLI profile.
    if (process.env.NODE_TEST_CONTEXT && process.env.CARECLOUD_WEB_CONFIG && config.protocol !== 'ftps') return config;
    if (config.protocol !== 'ftps') throw new Error('Pro veřejný web nastav FTPS příkazem setup.');
    return { ...config, publicUrl };
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    throw new Error('Pro stažení nebo publikování nejdřív spusť setup v terminálu. Veřejný katalog je dostupný přes HTTPS.');
  }
}

async function saveProfile(settings) {
  validateSftpConfig(settings);
  const target = configPath();
  await mkdir(path.dirname(target), { recursive: true, mode: 0o700 });
  const staging = await mkdtemp(path.join(path.dirname(target), '.carecloud-config-'));
  try {
    const file = path.join(staging, 'config.json');
    await writeFile(file, JSON.stringify(settings, null, 2) + '\n', { mode: 0o600 });
    await rename(file, target);
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}

function storePassword(config) {
  if (process.platform !== 'darwin' || !process.stdin.isTTY) {
    throw new Error('Pro uložení hesla spusť příkaz v terminálu na macOS.');
  }
  const result = spawnSync('/usr/bin/security', [
    'add-generic-password', '-U', '-a', config.user, '-s', keychainService(config), '-w',
  ], { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error('Uložení hesla do klíčenky se nepodařilo.');
}

async function setup() {
  if (process.platform !== 'darwin' || !process.stdin.isTTY) {
    throw new Error('Příkaz setup spusť v terminálu na macOS.');
  }
  const terminal = createInterface({ input: process.stdin, output: process.stdout });
  let config;
  try {
    config = {
      protocol: 'ftps', auth: 'password',
      host: (await terminal.question('FTPS host: ')).trim(),
      user: (await terminal.question('FTPS uživatel: ')).trim(),
      port: Number((await terminal.question('FTPS port [21]: ')).trim() || '21'),
      remoteRoot: (await terminal.question('Vzdálený webový kořen [/]: ')).trim() || '/',
    };
  } finally {
    terminal.close();
  }
  validateSftpConfig(config);
  storePassword(config);
  await saveProfile(config);
  return 'FTPS profil je uložený a heslo je v klíčence macOS.';
}

async function savePassword() {
  storePassword(await requireConfig());
  return 'Heslo FTPS je uložené v klíčence macOS.';
}

async function expectedRevision(dir) {
  try {
    return (await readText(revisionFile(dir))).trim();
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return null;
  }
}

async function sync(dir) {
  const project = validateProject(await readJson(projectFile(dir)));
  const config = await requireConfig();
  const baseRevision = await expectedRevision(dir);
  const parent = path.dirname(dir);
  const staging = await mkdtemp(path.join(parent, '.carecloud-sync-'));
  const remoteCopy = path.join(staging, project.slug);
  try {
    const remoteRevision = await pullProject(config, remoteCopy, project.slug, { keepManifest: true });
    const downloaded = validateProject(await readJson(projectFile(remoteCopy)));
    if (downloaded.slug !== project.slug) throw new Error('Stažený manifest patří jinému projektu.');

    const { revision, differences } = await compareProjectFiles(dir, remoteCopy);
    const localChanges = revision !== (baseRevision ?? remoteRevision);
    const currentBase = baseRevision === remoteRevision;
    let directory = dir;
    if (!currentBase) {
      await writeFile(revisionFile(remoteCopy), remoteRevision + '\n', { mode: 0o600 });
      await rm(path.join(remoteCopy, '.carecloud-files.json'));
      directory = await mkdtemp(path.join(parent, `${path.basename(dir)}-ftps-`));
      try {
        await rename(remoteCopy, directory);
      } catch (error) {
        await rmdir(directory).catch(() => {});
        throw error;
      }
    }
    return JSON.stringify({
      slug: project.slug,
      remoteRevision,
      status: currentBase ? 'current' : localChanges && differences.length ? 'merge-required' : 'use-remote-copy',
      directory,
      localDirectory: dir,
      localChanges,
      differences,
      kitDifferences: differences.filter(file => file.startsWith('ui/')),
    }, null, 2);
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}

async function updateCatalog(config, staging, project) {
  const rawCatalog = await readCatalog(config);
  const entries = rawCatalog === null ? [] : JSON.parse(rawCatalog).map(validateProject);
  const projects = entries.filter(entry => entry.slug !== project.slug);
  projects.push(project);
  projects.sort((a, b) => a.title.localeCompare(b.title, 'cs') || a.slug.localeCompare(b.slug));

  const json = path.join(staging, 'projects.json');
  const index = path.join(staging, 'index.html');
  await writeFile(json, JSON.stringify(projects, null, 2) + '\n');
  await writeFile(index, listing('UI projekty', projects.map(({ slug, title }) => [`./${slug}/index.html`, title])));
  await publishCatalog(config, json, 'projects.json');
  await publishCatalog(config, index);
}

async function recover(slug) {
  validateProject({ slug, title: slug });
  const config = await requireConfig();
  const staging = await mkdtemp(path.join(tmpdir(), 'carecloud-catalog-'));
  try {
    if (config.publicUrl) await verifyHostingRoot(config);
    await withPublishLock(config, async () => {
      await recoverProject(config, slug, async project => {
        await updateCatalog(config, staging, validateProject(project));
      });
    });
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
  return `Obnoveno: ${slug}. Před další úpravou spusť sync.`;
}

async function publish(dir) {
  const config = await requireConfig();
  const project = validateProject(await readJson(projectFile(dir)));
  const revision = await expectedRevision(dir);
  const staging = await mkdtemp(path.join(tmpdir(), 'carecloud-catalog-'));
  try {
    if (config.publicUrl) await verifyHostingRoot(config);
    await withPublishLock(config, async () => {
      const next = await publishProject(config, dir, project.slug, revision,
        () => prepare(dir), () => updateCatalog(config, staging, project));
      await writeFile(revisionFile(dir), next + '\n', { mode: 0o600 });
    });
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
  const relative = `${project.slug}/index.html`;
  return `Publikováno: ${config.publicUrl ? new URL(relative, config.publicUrl).href : '/' + relative}`;
}

const commands = {
  list: { args: '[SLOŽKA]', min: 0, max: 1, run: async (folder = process.cwd()) =>
    JSON.stringify(await discoverProjects(folder, publicUrl), null, 2) },
  setup: { args: '', min: 0, max: 0, run: setup },
  password: { args: '', min: 0, max: 0, run: savePassword },
  init: { args: 'SLOŽKA SLUG "NÁZEV"', min: 3, max: 3, run: async (folder, slug, title) => {
    const dir = path.resolve(folder);
    await init(dir, validateProject({ slug, title }));
    return dir;
  } },
  sync: { args: 'SLOŽKA', min: 1, max: 1, run: folder => sync(path.resolve(folder)) },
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
  recover: { args: 'SLUG', min: 1, max: 1, run: recover },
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
