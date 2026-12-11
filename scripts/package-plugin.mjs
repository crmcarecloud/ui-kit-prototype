#!/usr/bin/env node
import { cp, mkdir, mkdtemp, readdir, rename, rm, lstat } from 'node:fs/promises';
import { realpathSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { packageRoot, validatePlugin } from './validate-plugin.mjs';

// Runtime assets and skill-local scripts are included; maintainer tooling is not.
export const distributionEntries = ['plugin.json', '.agents', '.claude-plugin', '.devin-plugin', 'assets', 'guide', 'skills', 'README.md'];
const excluded = new Set(['node_modules', 'dist', '.git', '.idea', 'runtime', '.DS_Store']);
export async function packagePlugin(output, root = packageRoot) {
  if (!output) throw new Error('Required: --output <directory>');
  root = path.resolve(root);
  output = path.resolve(output);
  if (output === root || root.startsWith(output + path.sep) || output.startsWith(root + path.sep)) throw new Error('Output must be outside the source plugin directory');
  try { await lstat(output); throw new Error(`Output already exists: ${output}`); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  const checked = await validatePlugin(root);
  if (!checked.valid) throw new Error(`Source validation failed:\n${checked.errors.join('\n')}`);
  await mkdir(path.dirname(output), { recursive: true });
  const staging = await mkdtemp(path.join(path.dirname(output), '.plugin-package-'));
  const filter = async source => {
    if (excluded.has(path.basename(source))) return false;
    if ((await lstat(source)).isSymbolicLink()) throw new Error(`Symlinks are not distributable: ${source}`);
    return true;
  };
  try {
    for (const entry of distributionEntries) {
      const source = path.join(root, entry);
      await cp(source, path.join(staging, entry), { recursive: true, filter, errorOnExist: true, force: false });
    }
    const checkedOutput = await validatePlugin(staging);
    if (!checkedOutput.valid) throw new Error(`Distribution validation failed:\n${checkedOutput.errors.join('\n')}`);
    // Reserve the destination exclusively; never replace an existing directory.
    await mkdir(output);
    try {
      for (const name of await readdir(staging)) await rename(path.join(staging, name), path.join(output, name));
    } catch (error) { await rm(output, { recursive: true, force: true }); throw error; }
    return { output, version: checkedOutput.version, skillCount: checkedOutput.skillCount };
  } finally { await rm(staging, { recursive: true, force: true }); }
}
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const args = process.argv.slice(2);
    if (args.length !== 2 || args[0] !== '--output') throw new Error('Usage: node scripts/package-plugin.mjs --output <directory>');
    console.log(JSON.stringify(await packagePlugin(args[1]), null, 2));
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
