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
      path.resolve(dir, path.dirname(file), specifier) === commonModule), file);
    const localRefs = [...imports, ...[...html.matchAll(/(?:href|src)="([^"]+\.(?:css|mjs))"/g)].map(match => match[1])];
    for (const ref of localRefs.filter(ref => ref.startsWith('.'))) {
      assert.ok((await stat(path.resolve(dir, path.dirname(file), ref))).isFile(), `${file}: ${ref}`);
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
  await assert.rejects(run('publish', dir), /nastav SFTP/);
  await assert.rejects(run('pull', 'main-ui', path.join(temp, 'pull')), /nastav SFTP/);

  await run('configure', 'files.example.test', 'editor', '/www/projects', '2222');
  assert.deepEqual(JSON.parse(await readFile(config, 'utf8')), {
    host: 'files.example.test', user: 'editor', port: 2222, remoteRoot: '/www/projects',
  });
  assert.equal((await stat(config)).mode & 0o777, 0o600);
  await assert.rejects(run('configure', 'files.example.test', 'different', '/www/projects'), /EEXIST/);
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
  await run('configure', 'local.test', 'editor', remote);
  await run('init', project, 'main-ui', 'Main UI');
  await run('publish', project);
  assert.match(await readFile(path.join(remote, 'index.html'), 'utf8'), /main-ui\/index\.html/);
  assert.match(await readFile(path.join(remote, 'main-ui/ui-kit-docs/index.html'), 'utf8'), /ui\/index\.mjs/);

  await run('pull', 'main-ui', copy);
  await assert.rejects(run('pull', 'main-ui', copy), /EEXIST/);
  await copyFile(path.join(project, 'pages/ukazka.html'), path.join(project, 'pages/prehled.html'));
  await run('publish', project);
  assert.match(await readFile(path.join(remote, 'main-ui/pages/index.html'), 'utf8'), /prehled\.html/);
  await assert.rejects(run('publish', copy), /revize projektu se změnila/);

  const second = path.join(temp, 'second');
  await run('init', second, 'custom-eshop', 'Custom e-shop');
  await run('publish', second);
  const projects = JSON.parse(await readFile(path.join(remote, 'projects.json'), 'utf8'));
  assert.deepEqual(projects.map(entry => entry.slug), ['custom-eshop', 'main-ui']);
});
