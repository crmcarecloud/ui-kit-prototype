import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';

const exec = promisify(execFile);

export const hosting = Object.freeze({
  protocol: 'ftps',
  host: 'tla01.vas-server.cz',
  user: 'uikits',
  port: 21,
  remoteRoot: '/',
  auth: 'password',
  publicUrl: 'https://ui-kits.jakubpexa.cz/',
});

export function ftpsKeychainService({ host, port }) {
  return `CareCloud Project Web FTPS ${host}:${port}`;
}

async function passwordFromKeychain(config) {
  if (process.platform !== 'darwin') throw new Error('Zadání hesla FTPS podporuje klíčenka macOS.');
  try {
    const { stdout } = await exec('/usr/bin/security', [
      'find-generic-password', '-a', config.user, '-s', ftpsKeychainService(config), '-w',
    ]);
    return stdout.replace(/\r?\n$/, '');
  } catch (error) {
    throw new Error('Heslo FTPS není dostupné v klíčence. Spusť příkaz password v terminálu.', { cause: error });
  }
}

function curl(config, cwd, password, options, remote = '') {
  const origin = `ftp://${config.host}:${config.port}/`;
  const args = [
    '--disable', '--config', '-', '--ssl-reqd', '--proto', '=ftp',
    '--silent', '--show-error', '--connect-timeout', '15', '--max-time', '180',
    '--ftp-method', 'nocwd', ...options, '--url', origin + remote,
  ];
  const secret = `${config.user}:${password}`.replace(/[\\"]/g, '\\$&').replace(/[\r\n]/g, char => char === '\n' ? '\\n' : '\\r');
  return new Promise((resolve, reject) => {
    const child = spawn('curl', args, { cwd, stdio: ['pipe', 'ignore', 'pipe'] });
    let diagnostics = '';
    child.stderr.setEncoding('utf8');
    child.stderr.on('data', chunk => { diagnostics = (diagnostics + chunk).slice(-4096); });
    child.stdin.on('error', error => { if (error.code !== 'EPIPE') reject(error); });
    child.on('error', reject);
    child.on('close', (code, signal) => {
      if (code === 0) resolve();
      else reject(Object.assign(new Error(`FTPS selhalo (${signal ?? code}). ${diagnostics.trim()}`), {
        missingRemoteFile: code === 78,
      }));
    });
    child.stdin.end(`user = "${secret}"\n`);
  });
}

export function ftpsOperation(command) {
  const [verb, from, to] = command.split(' ');
  switch (verb) {
    case 'get': return { options: ['--output', to], remote: from };
    case 'put': return { options: ['--upload-file', from], remote: to };
    case 'mkdir': return { quote: `MKD ${from}` };
    case '-mkdir': return { quote: `*MKD ${from}` };
    case 'rmdir': return { quote: `RMD ${from}` };
    case '-rmdir': return { quote: `*RMD ${from}` };
    case '-rm': return { quote: `*DELE ${from}` };
    case 'rename': return { quotes: [`RNFR ${from}`, `RNTO ${to}`] };
    default: throw new Error(`Neznámá operace FTPS: ${verb}`);
  }
}

export async function ftps(config, cwd, commands) {
  const password = await passwordFromKeychain(config);
  if (!password || /[\r\n\x00]/.test(password)) throw new Error('Neplatné FTPS heslo v klíčence.');
  let pending = [];
  for (const command of commands) {
    const { quote, quotes, options, remote } = ftpsOperation(command);
    if (!options) {
      pending.push(...(quotes || [quote]));
      continue;
    }
    await curl(config, cwd, password, [
      ...pending.flatMap(value => ['--quote', value]),
      ...options,
    ], remote);
    pending = [];
  }
  if (pending.length) {
    await curl(config, cwd, password, [
      ...pending.flatMap(value => ['--quote', value]),
      '--head',
    ]);
  }
}
