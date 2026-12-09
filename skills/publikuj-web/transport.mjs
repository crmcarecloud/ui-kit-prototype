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

// Call under withPublishLock. Supply null for a new project or the last pulled/published revision.
export async function publishProject(config, directory, slug, expectedRevision) {
  const remote = projectPath(config, slug);
  if (expectedRevision !== null && (typeof expectedRevision !== 'string' || !digest.test(expectedRevision))) {
    throw new Error('Neplatná očekávaná revize projektu.');
  }
  return withTemporaryDirectory(async staging => {
    const found = await remoteGet(config, staging, `${remote}/${manifestName}`, 'current.json', true);
    const currentRevision = found ? sha256(await readFile(path.join(staging, 'current.json'))) : null;
    if (currentRevision !== expectedRevision) {
      throw new Error('Vzdálená revize projektu se změnila. Stáhni aktuální projekt a sluč změny před publikováním.');
    }

    const { files, directories, revision } = await prepareSnapshot(directory, staging);
    const remoteStage = remotePath(config, `.carecloud-stage-${randomUUID()}`);
    const changedFiles = files.filter(file => !rootFiles.has(file));
    changedFiles.push('project.json', 'index.html', manifestName);
    // Transfer the entire snapshot before replacing any live files.
    await transfer(config, staging, [`mkdir ${remoteStage}`]);
    try {
      await transfer(config, staging, [
        ...directories.map(subdir => `mkdir ${remoteStage}/${subdir}`),
        ...changedFiles.map(file => `put ${file} ${remoteStage}/${file}`),
      ]);
      // Reserve the name even if an unmanaged directory already exists.
      if (expectedRevision === null) await transfer(config, staging, [`mkdir ${remote}`]);
      if (expectedRevision === null && config.protocol !== 'ftps') {
        try {
          await transfer(config, staging, [`rename ${remoteStage} ${remote}`]);
        } catch (error) {
          // Remove only an empty reservation created by this publish.
          await transfer(config, staging, [`-rmdir ${remote}`]).catch(() => {});
          throw error;
        }
      } else {
        await transfer(config, staging, [
          ...directories.map(subdir => `-mkdir ${remote}/${subdir}`),
          ...changedFiles.map(file => `rename ${remoteStage}/${file} ${remote}/${file}`),
        ]);
      }
      return revision;
    } finally {
      await cleanupStage(config, remoteStage, changedFiles, directories);
    }
  });
}

export async function pullProject(config, directory, slug) {
  const remote = projectPath(config, slug);
  const target = path.resolve(directory);
  return withTemporaryDirectory(async staging => {
    const current = path.join(staging, 'current.json');
    await remoteGet(config, staging, `${remote}/${manifestName}`, 'current.json');
    const manifest = await readFile(current);
    const files = readManifest(manifest);
    const payload = path.join(staging, 'project');
    await mkdir(payload);
    for (const file of files) {
      await mkdir(path.dirname(path.join(payload, file.path)), { recursive: true });
    }
    await transfer(config, payload, files.map(file => `get ${remote}/${file.path} ${file.path}`));
    for (const file of files) {
      if (sha256(await readFile(path.join(payload, file.path))) !== file.sha256) {
        throw new Error('Stažené soubory neodpovídají manifestu. Zopakuj stažení po dokončení publikace.');
      }
    }
    await remoteGet(config, staging, `${remote}/${manifestName}`, 'latest.json');
    const revision = sha256(manifest);
    if (sha256(await readFile(path.join(staging, 'latest.json'))) !== revision) {
      throw new Error('Projekt se během stahování změnil. Zopakuj stažení.');
    }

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
