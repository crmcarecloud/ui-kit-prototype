import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { publishCatalog, publishProject, pullProject, readCatalog, validateSftpConfig, withPublishLock } from '../skills/publikuj-web/transport.mjs';

const sftpClient = '/usr/bin/sftp';
const sftpServer = ['/usr/libexec/sftp-server', '/usr/lib/openssh/sftp-server', '/usr/libexec/openssh/sftp-server']
  .find(candidate => existsSync(candidate));

test('SFTP odmítne nebezpečné parametry ještě před spuštěním klienta', () => {
  const valid = { host: 'hosting.example', user: 'publisher', remoteRoot: '/htdocs/projects' };
  assert.doesNotThrow(() => validateSftpConfig(valid));
  for (const invalid of [
    { host: '-oProxyCommand' }, { user: 'user@other' }, { remoteRoot: '/some/../other' },
    { remoteRoot: '/some\nrm other' }, { remoteRoot: '/with space' }, { remoteRoot: 'relative/path' },
    { port: 0 }, { port: '22' },
  ]) assert.throws(() => validateSftpConfig({ ...valid, ...invalid }));
});

test('přenos projektu a katalogu přes lokální OpenSSH SFTP bez sítě', {
  skip: !sftpServer || !existsSync(sftpClient),
}, async () => {
  const base = await mkdtemp(path.join(tmpdir(), 'carecloud-test-'));
  const bin = path.join(base, 'bin');
  const remoteRoot = path.join(base, 'remote');
  const source = path.join(base, 'source');
  const pull = path.join(base, 'pull');
  const catalog = path.join(base, 'projects.json');
  const remoteProject = path.join(remoteRoot, 'main-ui');
  const previousPath = process.env.PATH;
  const config = { host: 'unused.example', user: 'publisher', remoteRoot };

  try {
    await mkdir(bin);
    await mkdir(remoteRoot);
    await mkdir(path.join(source, 'ui'), { recursive: true });
    const launcher = `#!/bin/sh\nexec "${sftpClient}" -D "${sftpServer}" "$@"\n`;
    await writeFile(path.join(bin, 'sftp'), launcher, { mode: 0o700 });
    process.env.PATH = `${bin}${path.delimiter}${previousPath}`;
    await writeFile(path.join(source, 'index.html'), '<h1>Projekt</h1>');
    await writeFile(path.join(source, 'project.json'), '{"name":"Pilot"}');
    await writeFile(path.join(source, 'ui/index.mjs'), 'export const version = 1;');
    await writeFile(path.join(source, '.carecloud-revision'), 'local only');
    await writeFile(path.join(source, 'ui/.private'), 'local only');
    await writeFile(catalog, '["main-ui"]');

    assert.equal(await readCatalog(config), null);
    const first = await withPublishLock(config, async () => {
      await assert.rejects(withPublishLock(config, () => assert.fail('druhý zapisovač musí počkat')), /zámek/);
      const revision = await publishProject(config, source, 'main-ui', null);
      await publishCatalog(config, catalog, 'projects.json');
      return revision;
    });
    assert.match(first, /^[a-f0-9]{64}$/);
    assert.equal(await readCatalog(config), '["main-ui"]');
    assert.deepEqual((await readdir(remoteProject)).sort(), ['.carecloud-files.json', 'index.html', 'project.json', 'ui']);
    assert.deepEqual(await readdir(path.join(remoteProject, 'ui')), ['index.mjs']);

    assert.equal(await pullProject(config, pull, 'main-ui'), first);
    assert.equal(await readFile(path.join(pull, 'ui/index.mjs'), 'utf8'), 'export const version = 1;');
    await assert.rejects(pullProject(config, pull, 'main-ui'), { code: 'EEXIST' });

    await writeFile(path.join(source, 'ui/index.mjs'), 'export const version = 2;');
    await assert.rejects(withPublishLock(config, () => publishProject(config, source, 'main-ui', null)), /revize/);
    const second = await withPublishLock(config, () => publishProject(config, source, 'main-ui', first));
    assert.notEqual(second, first);
    assert.equal(await readFile(path.join(remoteProject, 'ui/index.mjs'), 'utf8'), 'export const version = 2;');

    await writeFile(path.join(remoteProject, 'ui/index.mjs'), 'unmanaged edit');
    const interruptedPull = path.join(base, 'interrupted');
    await assert.rejects(pullProject(config, interruptedPull, 'main-ui'), /manifestu/);
    assert.equal(existsSync(interruptedPull), false);

    const unmanaged = path.join(remoteRoot, 'custom-eshop');
    await mkdir(unmanaged);
    await writeFile(path.join(unmanaged, 'index.html'), 'existing');
    await assert.rejects(withPublishLock(config, () => publishProject(config, source, 'custom-eshop', null)), /SFTP selhalo/);
    assert.equal(await readFile(path.join(unmanaged, 'index.html'), 'utf8'), 'existing');

    await symlink(path.join(source, 'index.html'), path.join(source, 'ui/alias.html'));
    await assert.rejects(withPublishLock(config, () => publishProject(config, source, 'amberplasma', null)), /Nelze publikovat/);
    assert.deepEqual((await readdir(remoteRoot)).sort(), ['custom-eshop', 'main-ui', 'projects.json']);
  } finally {
    process.env.PATH = previousPath;
    await rm(base, { recursive: true, force: true });
  }
});

test('OpenSSH předává SSH volbu BatchMode=no před výchozí volbou SFTP', {
  skip: process.platform !== 'darwin' || !existsSync(sftpClient),
}, async () => {
  const base = await mkdtemp(path.join(tmpdir(), 'carecloud-password-test-'));
  const previousPath = process.env.PATH;
  try {
    const ssh = path.join(base, 'ssh-probe');
    const captured = path.join(base, 'ssh-options');
    await writeFile(ssh, `#!/bin/sh
test -x "$SSH_ASKPASS" || exit 2
printf '%s\\n' "$SSH_ASKPASS_REQUIRE" "$CARECLOUD_SFTP_ACCOUNT" "$CARECLOUD_SFTP_SERVICE" "$@" > "${captured}"
exit 1
`, { mode: 0o700 });
    await writeFile(path.join(base, 'sftp'), `#!/bin/sh\nexec "${sftpClient}" -S "${ssh}" "$@"\n`, { mode: 0o700 });
    process.env.PATH = `${base}${path.delimiter}${previousPath}`;
    await assert.rejects(readCatalog({
      host: 'local.test', user: 'editor', remoteRoot: '/www', auth: 'password',
    }), /SFTP selhalo/);
    const args = (await readFile(captured, 'utf8')).split('\n');
    assert.deepEqual(args.slice(0, 3), ['force', 'editor', 'CareCloud Project Web SFTP local.test:22']);
    const batch = args.map(arg => arg.replace(/^-o[ ]*/, '')).filter(arg => /^BatchMode=/i.test(arg));
    assert.equal(batch[0], 'BatchMode=no');
  } finally {
    process.env.PATH = previousPath;
    await rm(base, { recursive: true, force: true });
  }
});

test('přednastavený FTPS profil a převod publikačních operací', async () => {
  const { ftpsOperation, hosting } = await import('../skills/publikuj-web/ftps.mjs');
  assert.doesNotThrow(() => validateSftpConfig(hosting));
  assert.deepEqual(hosting, {
    protocol: 'ftps', host: 'tla01.vas-server.cz', user: 'uikits', port: 21,
    remoteRoot: '/', auth: 'password', publicUrl: 'https://ui-kits.jakubpexa.cz/',
  });
  assert.deepEqual(ftpsOperation('put index.html /main-ui/index.html'), {
    options: ['--upload-file', 'index.html'], remote: '/main-ui/index.html',
  });
  assert.deepEqual(ftpsOperation('get /projects.json projects.json'), {
    options: ['--output', 'projects.json'], remote: '/projects.json',
  });
  assert.deepEqual(ftpsOperation('rename /.stage/index.html /main-ui/index.html'), {
    quotes: ['RNFR /.stage/index.html', 'RNTO /main-ui/index.html'],
  });
  assert.deepEqual(ftpsOperation('-rm /.stage/index.html'), { quote: '*DELE /.stage/index.html' });
});
