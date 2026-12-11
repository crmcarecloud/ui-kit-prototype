import { spawn } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { copyFile, mkdir, mkdtemp, readFile, readdir, rename, rm, rmdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ftps, ftpsKeychainService } from './ftps.mjs';

const manifestName = '.carecloud-files.json';
const rootFiles = new Set(['index.html', 'project.json']);
const publicDirectories = new Set(['ui', 'ui-kit-docs', 'pages', 'assets']);
const publicExtensions = new Set([
  '.html', '.css', '.js', '.mjs', '.jsx', '.ts', '.tsx', '.json', '.md',
  '.svg', '.png', '.jpg', '.jpeg', '.gif', '.webp', '.avif', '.ico',
  '.woff', '.woff2', '.ttf', '.otf', '.mp4', '.webm', '.pdf',
]);
const catalogFiles = new Set(['index.html', 'projects.json']);
const segment = /^[a-zA-Z0-9_][a-zA-Z0-9._-]*$/;
const digest = /^[a-f0-9]{64}$/;
const sha256 = content => createHash('sha256').update(content).digest('hex');

export function validateSftpConfig(config = {}) {
  const { host, user, remoteRoot, port = 22, auth = 'key', protocol = 'sftp' } = config;
  if (typeof host !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9.-]*$/.test(host)
    || typeof user !== 'string' || !/^[a-zA-Z0-9_][a-zA-Z0-9_.-]*$/.test(user)
    || typeof remoteRoot !== 'string' || !remoteRoot.startsWith('/')
    || (remoteRoot !== '/' && !remoteRoot.slice(1).split('/').every(part => segment.test(part)))
    || !Number.isInteger(port) || port < 1 || port > 65535
    || !['key', 'password'].includes(auth) || !['sftp', 'ftps'].includes(protocol)
    || (protocol === 'ftps' && auth !== 'password')) {
    throw new Error('Zadej platný host, účet, port a absolutní vzdálenou cestu bez koncového lomítka.');
  }
}

export function keychainService(config) {
  if (config.protocol === 'ftps') return ftpsKeychainService(config);
  const { host, port = 22 } = config;
  return `CareCloud Project Web SFTP ${host}:${port}`;
}

function sftp(config, cwd, commands) {
  validateSftpConfig(config);
  const { host, user, port = 22, auth = 'key' } = config;
  const usePassword = auth === 'password';
  if (usePassword && process.platform !== 'darwin') {
    throw new Error('SFTP autentizace heslem používá systémovou klíčenku macOS.');
  }
  // SFTP adds BatchMode=yes when processing -b. OpenSSH keeps the first value.
  const authentication = usePassword
    ? ['-oBatchMode=no', '-oPreferredAuthentications=password,keyboard-interactive', '-oNumberOfPasswordPrompts=1']
    : ['-oBatchMode=yes', '-oPreferredAuthentications=publickey'];
  const args = [
    ...authentication, '-b', '-', '-P', String(port),
    '-oStrictHostKeyChecking=yes', '-oConnectTimeout=15',
    '-oServerAliveInterval=15', '-oServerAliveCountMax=2',
    `${user}@${host}`,
  ];
  const env = usePassword ? {
    ...process.env,
    SSH_ASKPASS_REQUIRE: 'force',
    SSH_ASKPASS: fileURLToPath(new URL('./keychain-askpass.sh', import.meta.url)),
    CARECLOUD_SFTP_ACCOUNT: user,
    CARECLOUD_SFTP_SERVICE: keychainService(config),
  } : process.env;
  return new Promise((resolve, reject) => {
    const child = spawn('sftp', args, { cwd, env, stdio: ['pipe', 'ignore', 'pipe'] });
    let diagnostics = '';
    child.stderr.setEncoding('utf8');
    child.stderr.on('data', chunk => { diagnostics = (diagnostics + chunk).slice(-4096); });
    child.stdin.on('error', error => {
      if (error.code !== 'EPIPE') reject(error);
    });
    child.on('error', reject);
    child.on('close', (code, signal) => {
      if (code === 0) resolve();
      else reject(new Error(`SFTP selhalo (${signal ?? code}). ${diagnostics.trim()}`));
    });
    child.stdin.end(commands.join('\n') + '\n');
  });
}

function transfer(config, cwd, commands) {
  return config.protocol === 'ftps' ? ftps(config, cwd, commands) : sftp(config, cwd, commands);
}

function remotePath(config, ...parts) {
  validateSftpConfig(config);
  return path.posix.join(config.remoteRoot, ...parts);
}

function projectPath(config, slug) {
  if (typeof slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error('Neplatný identifikátor projektu.');
  }
  return remotePath(config, slug);
}

function isPublicFile(file) {
  const parts = file.split('/');
  return parts.length === 1 ? rootFiles.has(file)
    : publicDirectories.has(parts[0]) && parts.every(part => segment.test(part))
      && publicExtensions.has(path.posix.extname(file).toLowerCase());
}

async function remoteGet(config, cwd, remoteFile, localFile, optional = false) {
  try {
    await transfer(config, cwd, [`get ${remoteFile} ${localFile}`]);
  } catch (error) {
    // OpenSSH batch reports this for a missing literal path before opening it.
    if (optional && (error.missingRemoteFile || error.message.endsWith(`File "${remoteFile}" not found.`))) return false;
    throw error;
  }
  return true;
}

async function withTemporaryDirectory(callback, parent = tmpdir()) {
  const directory = await mkdtemp(path.join(parent, '.carecloud-sftp-'));
  try {
    return await callback(directory);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

export async function verifyHostingRoot(config) {
  const name = `carecloud-hosting-test-${randomUUID()}.txt`;
  const remote = remotePath(config, name);
  return withTemporaryDirectory(async directory => {
    await writeFile(path.join(directory, name), name);
    await transfer(config, directory, [`put ${name} ${remote}`]);
    try {
      const url = new URL(name, config.publicUrl);
      const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(15_000) });
      if (!response.ok || await response.text() !== name) {
        throw new Error(`FTPS kořen ${config.remoteRoot} neodpovídá webu ${config.publicUrl}. Nastav účet na složku této subdomény.`);
      }
    } finally {
      await transfer(config, directory, [`-rm ${remote}`]);
    }
  });
}

export async function withPublishLock(config, callback) {
  const lock = remotePath(config, '.carecloud-publish-lock');
  try {
    await transfer(config, undefined, [`mkdir ${lock}`]);
  } catch (error) {
    throw new Error(`Nelze získat zámek publikace (${lock}). ${error.message}`, { cause: error });
  }
  let operationError;
  try {
    return await callback();
  } catch (error) {
    operationError = error;
    throw error;
  } finally {
    try {
      await transfer(config, undefined, [`rmdir ${lock}`]);
    } catch (error) {
      const cleanupError = new Error(`Nelze uvolnit zámek publikace (${lock}). ${error.message}`, { cause: error });
      if (operationError) throw new AggregateError([operationError, cleanupError], `${operationError.message}\n${cleanupError.message}`);
      throw cleanupError;
    }
  }
}

async function prepareSnapshot(directory, staging) {
  const files = [];
  const directories = [];
  async function visit(relative = '') {
    const entries = await readdir(path.join(directory, relative), { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name, 'en'));
    for (const entry of entries) {
      if (!relative && !rootFiles.has(entry.name) && !publicDirectories.has(entry.name)) continue;
      if (entry.name.startsWith('.')) continue;
      const file = path.posix.join(relative, entry.name);
      if (!segment.test(entry.name) || entry.isSymbolicLink()) {
        throw new Error(`Nelze publikovat položku ${file}.`);
      }
      if (entry.isDirectory() && !rootFiles.has(file)) {
        directories.push(file);
        await mkdir(path.join(staging, file));
        await visit(file);
      } else if (entry.isFile() && isPublicFile(file)) {
        await copyFile(path.join(directory, file), path.join(staging, file));
        files.push({ path: file, sha256: sha256(await readFile(path.join(staging, file))) });
      } else {
        throw new Error(`Nepodporovaný soubor k publikování: ${file}.`);
      }
    }
  }
  await visit();
  if (![...rootFiles].every(file => files.some(entry => entry.path === file))) {
    throw new Error('Projekt k publikování musí obsahovat index.html a project.json.');
  }
  const manifest = JSON.stringify({ version: 1, files }) + '\n';
  await writeFile(path.join(staging, manifestName), manifest);
  return { files: files.map(file => file.path), directories, revision: sha256(manifest) };
}

function readManifest(content) {
  const manifest = JSON.parse(content);
  if (manifest?.version !== 1 || !Array.isArray(manifest.files)) throw new Error('Neplatný manifest SFTP projektu.');
  const seen = new Set();
  for (const file of manifest.files) {
    if (typeof file?.path !== 'string' || !isPublicFile(file.path)
      || typeof file.sha256 !== 'string' || !digest.test(file.sha256)
      || seen.has(file.path)) {
      throw new Error('Neplatná položka manifestu SFTP projektu.');
    }
    seen.add(file.path);
  }
  if (![...rootFiles].every(file => seen.has(file))) throw new Error('Neúplný manifest SFTP projektu.');
  return manifest.files;
}

async function cleanupStage(config, staging, files, directories) {
  await transfer(config, undefined, [
    ...files.map(file => `-rm ${staging}/${file}`),
    ...[...directories].reverse().map(directory => `-rmdir ${staging}/${directory}`),
    `-rmdir ${staging}`,
  ]).catch(() => {
    // A disconnected server may retain a uniquely named staging directory.
  });
}

const pendingName = 'pending.json';

async function readPending(config, local, stage) {
  if (!await remoteGet(config, local, `${stage}/${pendingName}`, 'pending.json', true)) return null;
  const { base, manifest } = JSON.parse(await readFile(path.join(local, 'pending.json')));
  if ((base !== null && (typeof base !== 'string' || !digest.test(base))) || typeof manifest !== 'string') {
    throw new Error('Neplatný záznam přerušeného nasazení.');
  }
  return { base, manifest, files: readManifest(manifest) };
}

async function remoteRevision(config, local, remote) {
  const found = await remoteGet(config, local, `${remote}/${manifestName}`, 'current.json', true);
  return found ? readFile(path.join(local, 'current.json')) : null;
}

function installationOrder(files) {
  return [...files].sort((a, b) => Number(a.endsWith('.html')) - Number(b.endsWith('.html')));
}

// Both entry points must run under the same publishing lock.
export async function publishProject(config, directory, slug, expectedRevision, prepare = async () => {}, finish = async () => {}) {
  const remote = projectPath(config, slug);
  const stage = remotePath(config, `.carecloud-pending-${slug}`);
  if (expectedRevision !== null && (typeof expectedRevision !== 'string' || !digest.test(expectedRevision))) {
    throw new Error('Neplatná očekávaná revize projektu.');
  }
  return withTemporaryDirectory(async local => {
    if (await readPending(config, local, stage)) {
      throw new Error(`Projekt má přerušené nasazení. Spusť recover ${slug}.`);
    }
    const current = await remoteRevision(config, local, remote);
    if ((current ? sha256(current) : null) !== expectedRevision) {
      throw new Error('Vzdálená revize projektu se změnila. Spusť sync na pracovní složce a přenes změny do ověřené kopie.');
    }
    if (current) await downloadVerifiedProject(config, local, remote, current);
    await prepare();
    const { files, directories: allDirectories, revision } = await prepareSnapshot(directory, local);
    const directories = allDirectories.filter(dir => files.some(file => file.startsWith(dir + '/')));
    const manifest = await readFile(path.join(local, manifestName), 'utf8');
    const order = [...installationOrder(files), manifestName];
    await writeFile(path.join(local, pendingName), JSON.stringify({ base: expectedRevision, manifest }));
    await transfer(config, local, [`mkdir ${stage}`]);
    let reserved = false;
    let journalStarted = false;
    try {
      await transfer(config, local, [
        ...directories.map(dir => `mkdir ${stage}/${dir}`),
        ...order.map(file => `put ${file} ${stage}/${file}`),
      ]);
      if (!current) {
        await transfer(config, local, [`mkdir ${remote}`]);
        reserved = true;
      }
      // Preserve the staged snapshot from this point, even when the connection drops.
      journalStarted = true;
      await transfer(config, local, [`put ${pendingName} ${stage}/.pending-upload`]);
      await transfer(config, local, [`rename ${stage}/.pending-upload ${stage}/${pendingName}`]);
      await transfer(config, local, [
        ...directories.map(dir => `-mkdir ${remote}/${dir}`),
        ...order.map(file => `rename ${stage}/${file} ${remote}/${file}`),
      ]);
      await finish();
      await cleanupStage(config, stage, [pendingName], directories);
      return revision;
    } catch (error) {
      if (journalStarted) {
        throw new Error(`Nasazení může být přerušené. Spusť recover ${slug}. ${error.message}`, { cause: error });
      }
      await cleanupStage(config, stage, [...order, '.pending-upload'], directories);
      if (reserved) await transfer(config, local, [`-rmdir ${remote}`]).catch(() => {});
      throw error;
    }
  });
}

export async function recoverProject(config, slug, finish = async () => {}) {
  const remote = projectPath(config, slug);
  const stage = remotePath(config, `.carecloud-pending-${slug}`);
  return withTemporaryDirectory(async local => {
    // The final journal rename may have lost its response before or after executing.
    let pending = await readPending(config, local, stage);
    if (!pending) {
      await transfer(config, local, [`rename ${stage}/.pending-upload ${stage}/${pendingName}`]).catch(() => {});
      pending = await readPending(config, local, stage);
    }
    if (!pending) throw new Error('Pro tento projekt není připravené obnovitelné nasazení.');
    const current = await remoteRevision(config, local, remote);
    const targetRevision = sha256(pending.manifest);
    const revision = current ? sha256(current) : null;
    if (revision !== pending.base && revision !== targetRevision) {
      throw new Error('Publikovaná revize se od přerušení změnila. Obnova byla zastavena.');
    }
    const directories = new Set();
    for (const { path: file } of pending.files) {
      for (let dir = path.posix.dirname(file); dir !== '.'; dir = path.posix.dirname(dir)) directories.add(dir);
    }
    const orderedDirectories = [...directories].sort();
    if (orderedDirectories.length) await transfer(config, local, orderedDirectories.map(dir => `-mkdir ${remote}/${dir}`));
    const hashes = new Map(pending.files.map(file => [file.path, file.sha256]));
    for (const file of installationOrder([...hashes.keys()])) {
      const found = await remoteGet(config, local, `${remote}/${file}`, 'verify-file', true);
      if (found && sha256(await readFile(path.join(local, 'verify-file'))) === hashes.get(file)) continue;
      await transfer(config, local, [`rename ${stage}/${file} ${remote}/${file}`]);
    }
    if (revision !== targetRevision) {
      await transfer(config, local, [`rename ${stage}/${manifestName} ${remote}/${manifestName}`]);
    }
    const { payload } = await downloadVerifiedProject(config, local, remote, pending.manifest);
    const project = JSON.parse(await readFile(path.join(payload, 'project.json')));
    await finish(project);
    await cleanupStage(config, stage, [...hashes.keys(), manifestName, pendingName, '.pending-upload'], orderedDirectories);
    return project;
  });
}

async function downloadVerifiedProject(config, staging, remote, manifest) {
  const files = readManifest(manifest);
  const payload = await mkdtemp(path.join(staging, '.verified-'));
  for (const file of files) {
    await mkdir(path.dirname(path.join(payload, file.path)), { recursive: true });
  }
  await transfer(config, payload, files.map(file => `get ${remote}/${file.path} ${file.path}`));
  for (const file of files) {
    if (sha256(await readFile(path.join(payload, file.path))) !== file.sha256) {
      throw new Error(`Stažený soubor ${file.path} neodpovídá manifestu. Ověř stav souboru na hostingu.`);
    }
  }
  await remoteGet(config, staging, `${remote}/${manifestName}`, 'latest.json');
  const revision = sha256(manifest);
  if (sha256(await readFile(path.join(staging, 'latest.json'))) !== revision) {
    throw new Error('Projekt se během stahování změnil. Zopakuj stažení.');
  }

  return { payload, revision };
}

export async function compareProjectFiles(directory, downloaded) {
  return withTemporaryDirectory(async staging => {
    const { revision } = await prepareSnapshot(directory, staging);
    const remoteFiles = readManifest(await readFile(path.join(downloaded, manifestName)));
    const localFiles = readManifest(await readFile(path.join(staging, manifestName)));
    const remoteHashes = new Map(remoteFiles.map(({ path, sha256 }) => [path, sha256]));
    const localHashes = new Map(localFiles.map(({ path, sha256 }) => [path, sha256]));
    const differences = [...new Set([...remoteHashes.keys(), ...localHashes.keys()])]
      .filter(file => remoteHashes.get(file) !== localHashes.get(file)).sort();
    return { revision, differences };
  });
}

export async function pullProject(config, directory, slug, { keepManifest = false } = {}) {
  const remote = projectPath(config, slug);
  const target = path.resolve(directory);
  return withTemporaryDirectory(async staging => {
    const current = path.join(staging, 'current.json');
    await remoteGet(config, staging, `${remote}/${manifestName}`, 'current.json');
    const manifest = await readFile(current);
    const { payload, revision } = await downloadVerifiedProject(config, staging, remote, manifest);
    if (keepManifest) await writeFile(path.join(payload, manifestName), manifest);
    await mkdir(target);
    try {
      await rename(payload, target);
    } catch (error) {
      await rmdir(target).catch(() => {});
      throw error;
    }
    return revision;
  }, path.dirname(target));
}

export async function readCatalog(config) {
  return withTemporaryDirectory(async directory => {
    const found = await remoteGet(config, directory, remotePath(config, 'projects.json'), 'projects.json', true);
    return found ? readFile(path.join(directory, 'projects.json'), 'utf8') : null;
  });
}

// Call under withPublishLock, after publishing the project.
export async function publishCatalog(config, localFile, filename = 'index.html') {
  if (!catalogFiles.has(filename)) throw new Error('Nepodporovaný soubor společného katalogu.');
  const stagedFile = remotePath(config, `.carecloud-catalog-${randomUUID()}`);
  const target = remotePath(config, filename);
  return withTemporaryDirectory(async directory => {
    await copyFile(localFile, path.join(directory, 'catalog'));
    try {
      await transfer(config, directory, [`put catalog ${stagedFile}`, `rename ${stagedFile} ${target}`]);
    } finally {
      await transfer(config, directory, [`-rm ${stagedFile}`]).catch(() => {});
    }
  });
}
