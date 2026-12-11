import { createHash } from 'node:crypto';
import { lstat, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const asset = /\.(?:mjs|js|css)$/i;
const document = /\.html$/i;

async function projectFiles(root) {
  const files = [];

  async function visit(relative) {
    const directory = path.join(root, relative);
    try {
      if (!(await lstat(directory)).isDirectory()) return;
      for (const entry of await readdir(directory, { withFileTypes: true })) {
        if (entry.name.startsWith('.')) continue;
        const file = path.posix.join(relative, entry.name);
        if (entry.isDirectory()) await visit(file);
        else if (entry.isFile() && (asset.test(file) || document.test(file))) files.push(file);
      }
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }

  if ((await lstat(path.join(root, 'index.html')).catch(error => {
    if (error.code !== 'ENOENT') throw error;
  }))?.isFile()) files.push('index.html');
  for (const directory of ['ui', 'ui-kit-docs', 'pages', 'assets']) await visit(directory);
  return files.sort();
}

function rewriteModule(source, url) {
  return source
    .replace(/(^[\t ]*(?:import|export)\s+(?:(?:[\w*$, \t]*\{[^}]*\}|[\w*$, \t]+)\s*\bfrom\s*)?)(['"])([^'"\r\n]+)\2/gm,
      (match, prefix, quote, value) => prefix + quote + url(value) + quote)
    .replace(/(\bimport\s*\(\s*)(['"])([^'"\r\n]+)\2(?=\s*[,)])/g,
      (match, prefix, quote, value) => prefix + quote + url(value) + quote);
}

function rewriteCss(source, url) {
  return source
    .replace(/(@import\s+)(['"])([^'"\r\n]+)\2/gi,
      (match, prefix, quote, value) => prefix + quote + url(value) + quote)
    .replace(/(\burl\(\s*)(?:(['"])([^'"\r\n]+)\2|([^'"()\s]+))(?=\s*\))/gi,
      (match, prefix, quote = '', quoted, bare) => prefix + quote + url(quoted ?? bare) + quote);
}

function rewriteHtml(source, url) {
  function attributes(tag) {
    return tag.replace(/(\s(?:href|src)\s*=\s*)(['"])([^'"]+)\2/gi,
      (match, prefix, quote, value) => prefix + quote + url(value, true, true) + quote);
  }

  return source.replace(/(<script\b[^>]*>)([\s\S]*?)(<\/script\s*>)|(<style\b[^>]*>)([\s\S]*?)(<\/style\s*>)|<link\b[^>]*>/gi,
    (match, script, js, scriptEnd, style, css, styleEnd) => {
      if (style) return style + rewriteCss(css, value => url(value, false, true)) + styleEnd;
      if (!script) return attributes(match);
      if (/\btype\s*=\s*['"]importmap['"]/i.test(script)) {
        const map = js.replace(/(:\s*)"([^"\r\n]+)"/g, (entry, prefix, value) => prefix + '"' + url(value) + '"');
        return script + map + scriptEnd;
      }
      if (/\btype\s*=\s*['"](?:module|text\/babel)['"]/i.test(script)) {
        return attributes(script) + rewriteModule(js, url) + scriptEnd;
      }
      return attributes(script) + js + scriptEnd;
    });
}

export async function versionProjectAssets(root, slug) {
  const files = await projectFiles(root);
  const knownAssets = new Set(files.filter(file => asset.test(file)));

  function rewrite(file, source, version) {
    function url(value, htmlAttribute = false, allowBare = false) {
      const [, pathname, query = '', fragment = ''] = value.match(/^([^?#]*)(?:\?([^#]*))?(#.*)?$/) ?? [];
      if (!pathname || !asset.test(pathname)) return value;
      const projectPrefix = `/${slug}/`;
      const target = pathname.startsWith(projectPrefix) ? pathname.slice(projectPrefix.length)
        : (/^\.{1,2}\//.test(pathname) || (allowBare && !/^[/\\]|:/.test(pathname))) ? path.posix.normalize(path.posix.join(path.posix.dirname(file), pathname))
          : null;
      if (!knownAssets.has(target)) return value;

      const separator = htmlAttribute ? '&amp;' : '&';
      const params = query.split(htmlAttribute ? /&amp;|&/ : '&').filter(param => param && !/^v(?:=|$)/.test(param));
      if (version) params.push(`v=${version}`);
      return pathname + (params.length ? '?' + params.join(separator) : '') + fragment;
    }

    if (document.test(file)) return rewriteHtml(source, url);
    if (/\.css$/i.test(file)) return rewriteCss(source, value => url(value, false, true));
    return rewriteModule(source, url);
  }

  const hash = createHash('sha256');
  const originals = new Map();
  for (const file of files) {
    const source = await readFile(path.join(root, file), 'utf8');
    originals.set(file, source);
    if (knownAssets.has(file)) hash.update(JSON.stringify([file, rewrite(file, source, null)]));
  }
  const version = hash.digest('hex').slice(0, 16);
  for (const [file, source] of originals) {
    const updated = rewrite(file, source, version);
    if (updated !== source) await writeFile(path.join(root, file), updated);
  }
  return version;
}
