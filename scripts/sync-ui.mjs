#!/usr/bin/env node
// Build the shared browser ESM and CSS for online project pages.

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

const templatePath = path.join(pkgDir, 'skills/publikuj-web/assets/site/index.html');
const template = readFileSync(templatePath, 'utf8');
// Verze Reactu se řídí import mapou v šabloně — tam je připnutá.
const reactVersion = template.match(/react@(\d+\.\d+\.\d+)/)?.[1] ?? '?';

// --- 1. Browserový ESM bundle UI kitu -------------------------------------

const uiIndex = path.join(uiDir, 'src/index.ts');
const entry = [
  `import * as kit from ${JSON.stringify(uiIndex)};`,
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

const uiModule = bundle.outputFiles[0].text;
writeFileSync(path.join(runtimeDir, 'ui.mjs'), uiModule);

// --- 2. Zkompilované CSS kitu ----------------------------------------------
// Vstup se generuje z uiDir, aby fungovalo UI_KIT_DIR i mimo monorepo.

const kitEntryCss = [
  "@import 'tailwindcss' source(none);",
  `@import ${JSON.stringify(path.join(uiDir, 'theme.css'))};`,
  `@source ${JSON.stringify(path.join(uiDir, 'src'))};`,
  `@source ${JSON.stringify(path.join(pkgDir, 'skills/publikuj-web/assets/site'))};`,
  '',
].join('\n');
const kitEntryPath = path.join(runtimeDir, 'kit-entry.css');
writeFileSync(kitEntryPath, kitEntryCss);

execFileSync(
  path.join(pkgDir, 'node_modules/.bin/tailwindcss'),
  ['-i', kitEntryPath, '-o', path.join(runtimeDir, 'kit.css')],
  { cwd: pkgDir, stdio: 'inherit' },
);
const kitCss = readFileSync(path.join(runtimeDir, 'kit.css'), 'utf8');

// --- 3. Katalog exportů -----------------------------------------------------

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
    template: 'skills/publikuj-web/assets/site/index.html',
    guide: 'guide/carecloud/',
  },
  versions: {
    react: reactVersion,
    tailwindcss: tailwindPkg.version,
    esbuild: (await import('esbuild')).version,
  },
  outputs: {
    'ui.mjs': { bytes: uiModule.length },
    'kit.css': { bytes: kitCss.length },
    'exports.json': { count: exportNames.length, bytes: exportsJson.length },
  },
};
writeFileSync(
  path.join(runtimeDir, 'manifest.json'),
  JSON.stringify(manifest, null, 2) + '\n',
);

const assetsDir = path.join(pkgDir, 'skills/publikuj-web/assets/carecloud-ui');
mkdirSync(assetsDir, { recursive: true });
copyFileSync(path.join(runtimeDir, 'ui.mjs'), path.join(assetsDir, 'carecloud.mjs'));
copyFileSync(path.join(runtimeDir, 'kit.css'), path.join(assetsDir, 'carecloud.css'));
copyFileSync(path.join(runtimeDir, 'exports.json'), path.join(assetsDir, 'exports.json'));
// Guide do pluginu přenáší samostatný scripts/sync-guide.mjs.

console.log('sync-ui: vygenerováno do runtime/');
for (const [file, info] of Object.entries(manifest.outputs)) {
  console.log(`  ${file} (${Math.round(info.bytes / 1024)} kB)`);
}
