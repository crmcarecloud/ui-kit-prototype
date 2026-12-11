import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { access, copyFile, mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { transform } from 'esbuild';
import { packagePlugin } from './package-plugin.mjs';

const exec = promisify(execFile);
const packageDir = fileURLToPath(new URL('../', import.meta.url));

test('distribuovaný projekt lze připravit bez SFTP a bez prohlížeče', async t => {
  const temp = await mkdtemp(path.join(tmpdir(), 'carecloud-project-test-'));
  t.after(() => rm(temp, { recursive: true, force: true }));
  const plugin = path.join(temp, 'plugin');
  await packagePlugin(plugin, packageDir);
  await assert.rejects(stat(path.join(plugin, 'skills/prototypuj/assets/prototyp.html')), { code: 'ENOENT' });

  const config = path.join(temp, 'config.json');
  const cli = path.join(plugin, 'skills/publikuj-web/project-web.mjs');
  const run = (...args) => exec(process.execPath, [cli, ...args], {
    env: { ...process.env, CARECLOUD_WEB_CONFIG: config },
  });
  const dir = path.join(temp, 'lokální kopie');
  const read = relative => readFile(path.join(dir, relative), 'utf8');

  await run('init', dir, 'main-ui', 'Main UI & <Demo> $&');
  await assert.rejects(run('init', dir, 'main-ui', 'Přepsat projekt'), /EEXIST/);
  const manifest = JSON.parse(await read('project.json'));
  assert.deepEqual(manifest, { slug: 'main-ui', title: 'Main UI & <Demo> $&' });

  const files = ['index.html', 'pages/ukazka.html', 'ui-kit-docs/index.html'];
  const commonModule = path.join(dir, 'ui/index.mjs');
  for (const file of files) {
    const html = await read(file);
    assert.doesNotMatch(html, /__PROJECT_TITLE__|globalThis\.CCUI/);
    const babel = html.indexOf('<script src="https://unpkg.com/@babel/standalone@7/babel.min.js"></script>');
    const inline = html.match(/<script type="text\/babel" data-type="module" data-presets="react">([\s\S]*?)<\/script>/);
    assert.ok(html.indexOf('<script type="importmap">') >= 0);
    assert.ok(babel > html.indexOf('<script type="importmap">') && babel < inline?.index, file);
    const jsx = inline[1];
    assert.match(jsx, /render\(<App \/>\)/);
    assert.doesNotMatch(jsx, /\bh\(/);
    await transform(jsx, { loader: 'jsx', format: 'esm', sourcefile: file });
    const imports = [...jsx.matchAll(/^\s*import .+ from\s+["']([^"']+)["']/gm)].map(match => match[1]);
    assert.ok(imports.some(specifier => specifier.startsWith('.') &&
      path.resolve(dir, path.dirname(file), specifier.split(/[?#]/)[0]) === commonModule), file);
    const localRefs = [...imports, ...[...html.matchAll(/(?:href|src)="([^"]+\.(?:css|mjs)(?:\?[^"]*)?)"/g)].map(match => match[1])];
    for (const ref of localRefs.filter(ref => ref.startsWith('.'))) {
      assert.ok((await stat(path.resolve(dir, path.dirname(file), ref.split(/[?#]/)[0]))).isFile(), `${file}: ${ref}`);
    }
  }
  assert.match(await read('index.html'), /Main UI &amp; &lt;Demo&gt; \$&amp;/);
  assert.match(await read('pages/index.html'), /href="\.\/ukazka\.html"/);
  assert.match(await read('ui/carecloud.mjs'), /export\s*\{/);
  await exec(process.execPath, ['--check', path.join(dir, 'ui/carecloud.mjs')]);
  assert.doesNotMatch(await read('ui/carecloud.mjs'), /^globalThis\.CCUI =/m);

  await copyFile(path.join(dir, 'pages/ukazka.html'), path.join(dir, 'pages/prehled.html'));
  await run('prepare', dir);
  assert.match(await read('pages/index.html'), /href="\.\/prehled\.html"/);
  await assert.rejects(run('publish', dir), /spusť setup/);
  await assert.rejects(run('pull', 'main-ui', path.join(temp, 'pull')), /spusť setup/);

  await assert.rejects(run('setup'), /terminálu na macOS/);
  await writeFile(path.join(dir, 'pages/index.html'), 'Vlastní rozcestník');
  await assert.rejects(run('prepare', dir), /není generovaný rozcestník/);
  assert.equal(await read('pages/index.html'), 'Vlastní rozcestník');
});

test('CLI publikuje web a zachytí konflikt přes lokální OpenSSH SFTP', async t => {
  const candidates = ['/usr/libexec/sftp-server', '/usr/lib/openssh/sftp-server'];
  let server;
  for (const candidate of candidates) {
    try {
      await access(candidate);
      server = candidate;
      break;
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  if (!server) return t.skip('Lokální OpenSSH sftp-server není k dispozici.');
  try {
    await access('/usr/bin/sftp');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return t.skip('Lokální OpenSSH sftp klient není k dispozici.');
  }

  const temp = await mkdtemp(path.join(tmpdir(), 'carecloud-sftp-test-'));
  t.after(() => rm(temp, { recursive: true, force: true }));
  const bin = path.join(temp, 'bin');
  const remote = path.join(temp, 'remote');
  await mkdir(bin);
  await mkdir(remote);
  await writeFile(path.join(bin, 'sftp'), `#!/bin/sh\nexec /usr/bin/sftp -D '${server}' "$@"\n`, { mode: 0o700 });
  const cli = path.join(packageDir, 'skills/publikuj-web/project-web.mjs');
  const run = (...args) => exec(process.execPath, [cli, ...args], {
    env: { ...process.env, PATH: `${bin}${path.delimiter}${process.env.PATH}`, CARECLOUD_WEB_CONFIG: path.join(temp, 'config.json') },
  });
  const project = path.join(temp, 'project');
  const copy = path.join(temp, 'kopie projektu');
  await writeFile(path.join(temp, 'config.json'), JSON.stringify({ host: 'local.test', user: 'editor', remoteRoot: remote }));
  await run('init', project, 'main-ui', 'Main UI');
  await run('publish', project);
  assert.match(await readFile(path.join(remote, 'index.html'), 'utf8'), /main-ui\/index\.html/);
  assert.match(await readFile(path.join(remote, 'main-ui/ui-kit-docs/index.html'), 'utf8'), /ui\/index\.mjs/);

  await run('pull', 'main-ui', copy);
  await assert.rejects(run('pull', 'main-ui', copy), /EEXIST/);
  const current = JSON.parse((await run('sync', copy)).stdout);
  assert.equal(current.status, 'current');
  assert.deepEqual(current.kitDifferences, []);

  await copyFile(path.join(project, 'pages/ukazka.html'), path.join(project, 'pages/prehled.html'));
  await writeFile(path.join(project, 'ui/status-label.mjs'), 'export const recoveryTest = true;\n');
  await writeFile(path.join(bin, 'sftp'), `#!/bin/sh
batch=$(cat)
if printf '%s\n' "$batch" | /usr/bin/grep -q 'rename .*carecloud-pending-main-ui/ui/.* /.*main-ui/ui/'; then
  printf '%s\n' "$batch" | /usr/bin/awk '1; /^rename .*main-ui\/ui\// { exit }' | /usr/bin/sftp -D '${server}' "$@"
  exit 1
fi
printf '%s\n' "$batch" | /usr/bin/sftp -D '${server}' "$@"
`, { mode: 0o700 });
  await assert.rejects(run('publish', project), /recover main-ui/);
  await assert.rejects(run('publish', project), /přerušené nasazení/);
  await writeFile(path.join(bin, 'sftp'), `#!/bin/sh\nexec /usr/bin/sftp -D '${server}' "$@"\n`, { mode: 0o700 });
  await run('recover', 'main-ui');
  assert.match(await readFile(path.join(remote, 'main-ui/ui/status-label.mjs'), 'utf8'), /recoveryTest/);
  const deployed = JSON.parse((await run('sync', project)).stdout);
  assert.equal(deployed.status, 'use-remote-copy');
  assert.match(await readFile(path.join(remote, 'main-ui/pages/index.html'), 'utf8'), /prehled\.html/);
  await assert.rejects(run('publish', copy), /revize projektu se změnila/);
  const fresh = JSON.parse((await run('sync', copy)).stdout);
  assert.equal(fresh.status, 'use-remote-copy');
  assert.equal(path.dirname(fresh.directory), temp);
  assert.match(await readFile(path.join(fresh.directory, 'pages/index.html'), 'utf8'), /prehled\.html/);

  await writeFile(path.join(copy, 'ui/status-label.mjs'), 'export const localEdit = true;\n');
  const conflict = JSON.parse((await run('sync', copy)).stdout);
  assert.equal(conflict.status, 'merge-required');
  assert.ok(conflict.kitDifferences.includes('ui/status-label.mjs'));
  assert.match(await readFile(path.join(copy, 'ui/status-label.mjs'), 'utf8'), /localEdit/);

  const servedModule = path.join(remote, 'main-ui/ui/status-label.mjs');
  await writeFile(servedModule, 'direct remote edit');
  await assert.rejects(run('publish', deployed.directory), /ui\/status-label\.mjs neodpovídá manifestu/);
  assert.equal(await readFile(servedModule, 'utf8'), 'direct remote edit');


  const second = path.join(temp, 'second');
  await run('init', second, 'custom-eshop', 'Custom e-shop');
  await run('publish', second);
  const projects = JSON.parse(await readFile(path.join(remote, 'projects.json'), 'utf8'));
  assert.deepEqual(projects.map(entry => entry.slug), ['custom-eshop', 'main-ui']);
});

test('vyhledání používá veřejný katalog a páruje místní kopie podle slugu', async t => {
  const { discoverProjects } = await import('../skills/publikuj-web/discovery.mjs');
  const root = await mkdtemp(path.join(tmpdir(), 'carecloud-discovery-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await writeFile(path.join(root, 'project.json'), '{"slug":"local","title":"Místní projekt"}');
  const copy = path.join(root, 'jinak-pojmenovana-slozka');
  await mkdir(copy);
  await writeFile(path.join(copy, 'project.json'), '{"slug":"carecloud","title":"Místní CareCloud"}');

  const base = 'https://ui-kits.example.test/';
  const found = await discoverProjects(root, base, async url => {
    assert.equal(url, base + 'projects.json');
    return Response.json([
      { slug: 'carecloud', title: 'CareCloud' },
      { slug: 'remote', title: 'Jen online' },
    ]);
  });
  assert.equal(found.catalog.error, null);
  const projects = Object.fromEntries(found.projects.map(project => [project.slug, project]));
  assert.equal(projects.carecloud.published.docs, base + 'carecloud/ui-kit-docs/index.html');
  assert.deepEqual(projects.carecloud.local, [{ path: copy, title: 'Místní CareCloud' }]);
  assert.deepEqual(projects.remote.local, []);
  assert.equal(projects.local.published, null);

  const offline = await discoverProjects(root, base, async () => new Response(null, { status: 503 }));
  assert.equal(offline.catalog.error, 'HTTP 503');
  assert.equal(offline.projects.length, 2);
});

test('prepare verzováním sjednotí HTML, import mapu, moduly a CSS po změně komponenty', async t => {
  const { versionProjectAssets } = await import('../skills/publikuj-web/asset-version.mjs');
  const root = await mkdtemp(path.join(tmpdir(), 'carecloud-version-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const files = {
    'index.html': '<link rel="stylesheet" href="ui/theme.css?x=1&amp;v=old#style"><script type="text/babel">\nimport { Button } from "./ui/index.mjs";\n</script>',
    'ui-kit-docs/index.html': '<script type="importmap">{"imports":{"ui":"../ui/index.mjs?v=old","react":"https://example.test/react.mjs?v=keep"}}</script><script type="module" src="./app.mjs"></script>',
    'ui-kit-docs/app.mjs': 'import { Button } from "ui";\n',
    'ui/index.mjs': 'export { Button } from "./button.mjs?v=old";\nexport const load = () => import("./button.mjs");\n',
    'ui/button.mjs': 'export const Button = 1;\n',
    'ui/theme.css': '@import url(./tokens.css?v=old);\n',
    'ui/tokens.css': ':root { --color: red; }\n',
  };
  for (const [file, contents] of Object.entries(files)) {
    await mkdir(path.dirname(path.join(root, file)), { recursive: true });
    await writeFile(path.join(root, file), contents);
  }
  const read = file => readFile(path.join(root, file), 'utf8');
  const first = await versionProjectAssets(root, 'carecloud');
  assert.match(first, /^[a-f0-9]{16}$/);
  assert.equal(await versionProjectAssets(root, 'carecloud'), first);
  await writeFile(path.join(root, 'ui/button.mjs'), 'export const Button = 2;\n');
  const next = await versionProjectAssets(root, 'carecloud');
  assert.notEqual(next, first);
  assert.ok((await read('index.html')).includes(`ui/theme.css?x=1&amp;v=${next}#style`));
  assert.ok((await read('index.html')).includes(`./ui/index.mjs?v=${next}`));
  assert.ok((await read('ui-kit-docs/index.html')).includes(`"ui":"../ui/index.mjs?v=${next}"`));
  assert.ok((await read('ui-kit-docs/index.html')).includes(`src="./app.mjs?v=${next}"`));
  assert.ok((await read('ui-kit-docs/index.html')).includes('https://example.test/react.mjs?v=keep'));
  assert.equal((await read('ui/index.mjs')).split(`./button.mjs?v=${next}`).length, 3);
  assert.ok((await read('ui/theme.css')).includes(`url(./tokens.css?v=${next})`));
  assert.equal(await versionProjectAssets(root, 'carecloud'), next);
});
