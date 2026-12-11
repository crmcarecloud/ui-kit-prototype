import { lstat, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

export const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function validateProject({ slug, title }) {
  if (typeof slug !== 'string' || !slugPattern.test(slug) || slug.length > 64 || slug === 'index') {
    throw new Error('Slug projektu musí mít nejvýše 64 znaků a obsahovat pouze malá písmena, číslice a oddělovací pomlčky. Slug index je vyhrazený.');
  }
  if (typeof title !== 'string' || !title.trim() || title.length > 120 || /[\x00-\x1f]/.test(title)) {
    throw new Error('Zadej název projektu o délce 1 až 120 znaků bez řídicích znaků.');
  }
  return { slug, title };
}

async function readCatalog(url, fetchCatalog) {
  try {
    const response = await fetchCatalog(url, {
      signal: AbortSignal.timeout(8000), cache: 'no-store', redirect: 'error',
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error('Katalog projektů nemá platný formát.');
    const projects = new Map();
    for (const entry of data) {
      const project = validateProject(entry ?? {});
      if (projects.has(project.slug)) throw new Error(`Duplicitní slug v katalogu: ${project.slug}`);
      projects.set(project.slug, project);
    }
    return { projects, error: null };
  } catch (error) {
    return { projects: new Map(), error: error.message };
  }
}

async function readLocal(root) {
  const ignored = new Set(['node_modules', 'dist', 'build', 'outputs']);
  const children = await readdir(root, { withFileTypes: true });
  const folders = [root, ...children
    .filter(entry => entry.isDirectory() && !entry.name.startsWith('.') && !ignored.has(entry.name))
    .map(entry => path.join(root, entry.name))];
  const projects = new Map();
  const warnings = [];
  for (const folder of folders) {
    const manifest = path.join(folder, 'project.json');
    try {
      if (!(await lstat(manifest)).isFile()) continue;
      const { slug, title } = validateProject(JSON.parse(await readFile(manifest, 'utf8')));
      const copies = projects.get(slug) ?? [];
      copies.push({ path: folder, title });
      projects.set(slug, copies);
    } catch (error) {
      if (error.code !== 'ENOENT') warnings.push({ path: manifest, error: error.message });
    }
  }
  return { projects, warnings };
}

export async function discoverProjects(directory, publicUrl, fetchCatalog = fetch) {
  const root = path.resolve(directory);
  const url = new URL('projects.json', publicUrl).href;
  const [remote, local] = await Promise.all([readCatalog(url, fetchCatalog), readLocal(root)]);
  const projects = [...new Set([...remote.projects.keys(), ...local.projects.keys()])]
    .map(slug => {
      const published = remote.projects.get(slug);
      const copies = local.projects.get(slug) ?? [];
      return {
        slug,
        title: published?.title ?? copies[0].title,
        published: published ? {
          site: new URL(`${slug}/index.html`, publicUrl).href,
          docs: new URL(`${slug}/ui-kit-docs/index.html`, publicUrl).href,
          pages: new URL(`${slug}/pages/index.html`, publicUrl).href,
        } : null,
        local: copies,
      };
    })
    .sort((a, b) => a.title.localeCompare(b.title, 'cs') || a.slug.localeCompare(b.slug));

  return { catalog: { url, error: remote.error }, directory: root, localWarnings: local.warnings, projects };
}
