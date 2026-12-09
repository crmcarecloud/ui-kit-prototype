#!/usr/bin/env node
/**
 * sync-ui — připraví browserové artefakty prototypovacího kitu z packages/ui.
 *
 * Výstupy do runtime/ (gitignorované):
 *   ui.mjs        — čitelný (neminifikovaný) ESM bundle celého `ui` exportu;
 *                   react* zůstává externí a řeší se import mapou prototypu
 *                   (jedna instance Reactu). Modul navíc vystavuje
 *                   `globalThis.CCUI` pro použití v Babel JSX bloku prototypu.
 *   kit.css       — čitelné zkompilované Tailwind CSS pro třídy uvnitř
 *                   packages/ui a šablony.
 *   theme.runtime.css — packages/ui/theme.css bez @import řádků; vkládá se do
 *                   <style type="text/tailwindcss">, aby Tailwind Play CDN
 *                   znal tokeny i pro nové utility v prototypu.
 *   prototyp.html — scripts/templates/prototyp.html s vloženými artefakty.
 *   manifest.json — verze zdrojů a vygenerovaných souborů.
 */

import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const pkgDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Zdrojový UI kit: v monorepu ../packages/ui, jinde přepiš přes UI_KIT_DIR.
// Balíček nezávisí na file: dependenci, aby šel klonovat jako samostatný repo.
const uiDir = path.resolve(process.env.UI_KIT_DIR ?? path.join(pkgDir, '../packages/ui'));
if (!existsSync(path.join(uiDir, 'src/index.ts'))) {
  console.error(
    `sync-ui: zdrojový UI kit nenalezen v ${uiDir}.\n` +
      'V monorepu leží v ../packages/ui; jinde nastav UI_KIT_DIR.',
  );
  process.exit(1);
}
const runtimeDir = path.join(pkgDir, 'runtime');
mkdirSync(runtimeDir, { recursive: true });

const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
const uiPkg = readJson(path.join(uiDir, 'package.json'));
const tailwindPkg = readJson(
  path.join(pkgDir, 'node_modules/tailwindcss/package.json'),
);

const templatePath = path.join(pkgDir, 'scripts/templates/prototyp.html');
const template = readFileSync(templatePath, 'utf8');
// Verze Reactu se řídí import mapou v šabloně — tam je připnutá.
const reactVersion = template.match(/react@(\d+\.\d+\.\d+)/)?.[1] ?? '?';

// --- 1. Browserový ESM bundle UI kitu -------------------------------------

const uiIndex = path.join(uiDir, 'src/index.ts');
const entry = [
  `import * as kit from ${JSON.stringify(uiIndex)};`,
  'globalThis.CCUI = kit;',
  `export * from ${JSON.stringify(uiIndex)};`,
  'export default kit;',
].join('\n');

// CJS balíček use-sync-external-store (závislost @base-ui) volá v prohlížeči
// require('react'); nahradíme ho ESM shimy v scripts/shims/.
const shimsDir = path.join(pkgDir, 'scripts/shims');
const esmShims = {
  name: 'esm-shims',
  setup(b) {
    b.onResolve(
      { filter: /^use-sync-external-store(\/shim(\/with-selector)?)?$/ },
      (args) => ({
        path: args.path.endsWith('with-selector')
          ? path.join(shimsDir, 'use-sync-external-store-with-selector.mjs')
          : path.join(shimsDir, 'use-sync-external-store.mjs'),
      }),
    );
  },
};

const bundle = await build({
  stdin: { contents: entry, resolveDir: pkgDir, loader: 'js' },
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  jsx: 'automatic',
  // Výstup je určený k čtení a ručnímu ladění prototypu. Neminifikujeme ho;
  // keepNames navíc zachová runtime názvy funkcí/tříd i když bundler kvůli
  // kolizím přejmenuje lokální symbol.
  minify: false,
  keepNames: true,
  plugins: [esmShims],
  external: [
    'react',
    'react-dom',
    'react-dom/*',
    'react/jsx-runtime',
    'react/jsx-dev-runtime',
  ],
  write: false,
  logLevel: 'warning',
});

let uiModule = bundle.outputFiles[0].text;
// Ochrana před předčasným ukončením <script> / komentářů v inline HTML.
uiModule = uiModule
  .replace(/<\/script/gi, '<\\/script')
  .replace(/<!--/g, '<\\!--');
writeFileSync(path.join(runtimeDir, 'ui.mjs'), uiModule);

// --- 2. Zkompilované CSS kitu ----------------------------------------------
// Vstup se generuje z uiDir, aby fungovalo UI_KIT_DIR i mimo monorepo.

const kitEntryCss = [
  "@import 'tailwindcss' source(none);",
  `@import ${JSON.stringify(path.join(uiDir, 'theme.css'))};`,
  `@source ${JSON.stringify(path.join(uiDir, 'src'))};`,
  `@source ${JSON.stringify(path.join(pkgDir, 'scripts/templates'))};`,
  '',
].join('\n');
const kitEntryPath = path.join(runtimeDir, 'kit-entry.css');
writeFileSync(kitEntryPath, kitEntryCss);

execFileSync(
  path.join(pkgDir, 'node_modules/.bin/tailwindcss'),
  ['-i', kitEntryPath, '-o', path.join(runtimeDir, 'kit.css')],
  { cwd: pkgDir, stdio: 'inherit' },
);
let kitCss = readFileSync(path.join(runtimeDir, 'kit.css'), 'utf8');
if (/<\/style/i.test(kitCss)) {
  throw new Error('kit.css obsahuje </style> — nelze bezpečně vložit do HTML.');
}

// --- 3. Runtime blok tématu pro Tailwind Play CDN ---------------------------
// theme.css bez @import řádků a bez komentářů. @import řádky nelze řešit
// v text/tailwindcss bloku (obsah je již zkompilovaný v kit.css) a komentáře
// musí pryč, protože browser build skenuje '@import' textově — i uvnitř
// komentářů — a jinak si rozbije registraci utility (ověřeno: 'p-4' apod.
// potom hlásí "unknown utility class").
const themeCss = readFileSync(path.join(uiDir, 'theme.css'), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .split('\n')
  .filter((line) => !line.trimStart().startsWith('@import'))
  // Po odstranění komentářů zůstávají jinak whitespace-only řádky
  // s koncovými mezerami.
  .map((line) => line.trimEnd())
  .join('\n')
  .replace(/^(?:\n)+/, '');
writeFileSync(path.join(runtimeDir, 'theme.runtime.css'), themeCss);

// --- 4. Vygenerovat prototyp.html ze šablony --------------------------------

const inject = (html, marker, value) => {
  if (!html.includes(marker)) {
    throw new Error(`Šablona neobsahuje marker ${marker}`);
  }
  return html.replace(marker, () => value);
};

let html = template;
html = inject(html, '/*SYNC:KIT_CSS*/', kitCss);
html = inject(html, '/*SYNC:THEME*/', themeCss);
html = inject(html, '/*SYNC:UI_MODULE*/', uiModule);
writeFileSync(path.join(runtimeDir, 'prototyp.html'), html);

// --- 5. Katalog exportů pro agenta -------------------------------------------

const exportNames = [];
const exportBlock = [...uiModule.matchAll(/export\s*\{([\s\S]*?)\}/g)]
  .at(-1)?.[1];
if (exportBlock) {
  for (const part of exportBlock.split(',')) {
    const name = part.split(/\s+as\s+/).pop().trim();
    if (name && name !== 'default') exportNames.push(name);
  }
}
const exportsJson = JSON.stringify(exportNames, null, 2) + '\n';
writeFileSync(path.join(runtimeDir, 'exports.json'), exportsJson);

// --- 6. Manifest ------------------------------------------------------------

const manifest = {
  generatedAt: new Date().toISOString(),
  sources: {
    ui: { path: 'packages/ui', version: uiPkg.version },
    theme: 'packages/ui/theme.css',
    template: 'scripts/templates/prototyp.html',
    guide: 'guide/carecloud/',
  },
  versions: {
    react: reactVersion,
    tailwindcss: tailwindPkg.version,
    esbuild: (await import('esbuild')).version,
  },
  outputs: {
    'ui.mjs': { bytes: uiModule.length, exposes: 'globalThis.CCUI' },
    'kit.css': { bytes: kitCss.length },
    'theme.runtime.css': { bytes: themeCss.length },
    'exports.json': { count: exportNames.length, bytes: exportsJson.length },
    'prototyp.html': { bytes: html.length },
  },
};
writeFileSync(
  path.join(runtimeDir, 'manifest.json'),
  JSON.stringify(manifest, null, 2) + '\n',
);

// --- 7. Podklady pro skill /prototypuj (balení pluginu) --------------------

const assetsDir = path.join(pkgDir, 'skills/prototypuj/assets');
mkdirSync(assetsDir, { recursive: true });
copyFileSync(
  path.join(runtimeDir, 'prototyp.html'),
  path.join(assetsDir, 'prototyp.html'),
);
copyFileSync(
  path.join(runtimeDir, 'exports.json'),
  path.join(assetsDir, 'exports.json'),
);
// Guide do pluginu přenáší samostatný scripts/sync-guide.mjs.

console.log('sync-ui: vygenerováno do runtime/');
for (const [file, info] of Object.entries(manifest.outputs)) {
  console.log(`  ${file} (${Math.round(info.bytes / 1024)} kB)`);
}
