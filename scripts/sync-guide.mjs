#!/usr/bin/env node
/**
 * sync-guide — převezme CareCloud guide ze zdroje pravdy do pluginu.
 *
 * Zdroj pravdy: ../ui-kit-docs/guide/*.md (v monorepu), jinde GUIDE_SRC_DIR.
 * Cíl:          guide/carecloud/*.md — doslovné kopie, které se commitují,
 *               aby plugin fungoval samostatně i bez monorepa.
 *
 * Soubory vlastněné pluginem (viz PLUGIN_OWNED) se nepřepisují ani nemažou.
 *
 * Použití:
 *   node scripts/sync-guide.mjs           # zkopíruje zdroj do pluginu
 *   node scripts/sync-guide.mjs --check   # jen porovná; při rozdílu skončí 1
 */

import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const pkgDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Soubory v guide/carecloud/, které nemají protějšek ve zdroji pravdy. */
export const PLUGIN_OWNED = ['html-prototyp.md'];

export const guideSourceDir = (root = pkgDir) =>
  path.resolve(process.env.GUIDE_SRC_DIR ?? path.join(root, '../ui-kit-docs/guide'));

const markdownFiles = (dir) =>
  readdirSync(dir)
    .filter((name) => name.endsWith('.md'))
    .sort();

/**
 * Porovná zdroj pravdy s kopií v pluginu.
 * Vrací null, když zdroj není dostupný (samostatná distribuce pluginu).
 */
export function diffGuide(root = pkgDir) {
  const sourceDir = guideSourceDir(root);
  const targetDir = path.join(root, 'guide/carecloud');
  if (!existsSync(sourceDir)) return null;

  const source = markdownFiles(sourceDir);
  const target = existsSync(targetDir)
    ? markdownFiles(targetDir).filter((name) => !PLUGIN_OWNED.includes(name))
    : [];

  const read = (dir, name) => readFileSync(path.join(dir, name), 'utf8');
  return {
    sourceDir,
    targetDir,
    source,
    missing: source.filter((name) => !target.includes(name)),
    stale: target.filter((name) => !source.includes(name)),
    changed: source.filter(
      (name) =>
        target.includes(name) && read(sourceDir, name) !== read(targetDir, name),
    ),
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  const diff = diffGuide();

  if (!diff) {
    console.log(
      `sync-guide: zdroj pravdy ${guideSourceDir()} není dostupný — ` +
        'plugin používá commitnutou kopii guide/carecloud/.',
    );
    process.exit(check ? 0 : 1);
  }

  const { sourceDir, targetDir, source, missing, stale, changed } = diff;
  const dirty = missing.length + stale.length + changed.length > 0;

  if (check) {
    if (!dirty) {
      console.log(`sync-guide: guide/carecloud/ odpovídá zdroji (${source.length} souborů).`);
    } else {
      for (const name of missing) console.error(`chybí v pluginu:   ${name}`);
      for (const name of changed) console.error(`liší se od zdroje: ${name}`);
      for (const name of stale) console.error(`navíc v pluginu:   ${name}`);
      console.error('Spusť `npm run sync-guide` a výsledek commitni.');
      process.exitCode = 1;
    }
  } else {
    mkdirSync(targetDir, { recursive: true });
    for (const name of source) {
      copyFileSync(path.join(sourceDir, name), path.join(targetDir, name));
    }
    for (const name of stale) rmSync(path.join(targetDir, name));
    console.log(
      `sync-guide: ${source.length} souborů z ${path.relative(pkgDir, sourceDir)} ` +
        `(změněno ${changed.length}, přidáno ${missing.length}, odebráno ${stale.length}).`,
    );
  }
}
