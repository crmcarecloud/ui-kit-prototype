#!/usr/bin/env node
/**
 * verify — otevře runtime/prototyp.html přes file:// v headless Chrome
 * a ověří: render UI kitu, chybějící konzolové chyby, dialog, přidání
 * záznamu z mock dat, přepnutí záložek a toast.
 *
 * Použití: node scripts/verify.mjs [cesta-k-html]
 * Bez argumentu ověří distribuovanou kostru a runtime kopii, pokud existuje.
 * Skript ověřuje demo zákazníků v kostře; pro jiné prototypy přizpůsob scénáře.
 * Chrome: CHROME_PATH env nebo standardní macOS instalace Google Chrome.
 */

import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const pkgDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const htmlPaths = process.argv[2]
  ? [path.resolve(process.argv[2])]
  : [path.join(pkgDir, 'skills/prototypuj/assets/prototyp.html'),
     path.join(pkgDir, 'runtime/prototyp.html')].filter((p, i) => i === 0 || existsSync(p));
const chromePath =
  process.env.CHROME_PATH ??
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

for (const htmlPath of htmlPaths) {
  if (!existsSync(htmlPath)) throw new Error(`Chybí ${htmlPath} — spusť sync-ui.`);
}
if (!existsSync(chromePath)) {
  throw new Error(`Chrome nenalezen (${chromePath}); nastav CHROME_PATH.`);
}

let browser;
try {
  browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-first-run', '--disable-gpu'],
  });
  for (const htmlPath of htmlPaths) await verifyHtml(browser, htmlPath);
} catch (error) {
  console.error('verify selhal:', error.message);
  process.exitCode = 1;
} finally {
  await browser?.close();
}

async function verifyHtml(browser, htmlPath) {
  console.log(`Ověřuji ${htmlPath}`);
  const errors = [];
  const warnings = [];
  const page = await browser.newPage();
  page.on('console', (msg) => {
    const text = msg.text();
    if (msg.type() === 'error') errors.push(`console.error: ${text}`);
    if (msg.type() === 'warning') warnings.push(`console.warn: ${text}`);
  });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));

  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'networkidle0' });
  await page.waitForSelector('[data-slot="table"]', { timeout: 15000 });

  let failed = 0;
  const report = (name, ok) => {
    console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`);
    if (!ok) failed += 1;
  };

  report(
    'UI kit se vykreslil (tabulka, badge, button)',
    await page.$$eval(
      '[data-slot="badge"], [data-slot="button"]',
      (els) => els.length >= 4,
    ),
  );

  // Dialog: otevřít, vyplnit formulář, odeslat.
  await page.click('[data-slot="dialog-trigger"]');
  await page.waitForSelector('[data-slot="dialog-content"]', { timeout: 5000 });
  await page.type('#cust-name', 'Test Uživatel');
  await page.type('#cust-email', 'test@priklad.cz');
  await page.click('[data-slot="dialog-content"] button[type="submit"]');
  await page.waitForFunction(
    () => !document.querySelector('[data-slot="dialog-content"]'),
    { timeout: 5000 },
  );
  report(
    'Dialog se otevřel, formulář přidal zákazníka a dialog zavřel',
    await page.$eval('body', (b) => b.textContent.includes('Test Uživatel')),
  );
  report(
    'Toast se zobrazil',
    await page.$eval('body', (b) => b.textContent.includes('Zákazník přidán')),
  );

  // Klávesnice: Escape zavře dialog.
  await page.click('[data-slot="dialog-trigger"]');
  await page.waitForSelector('[data-slot="dialog-content"]', { timeout: 5000 });
  await page.keyboard.press('Escape');
  await page.waitForFunction(
    () => !document.querySelector('[data-slot="dialog-content"]'),
    { timeout: 5000 },
  );
  report('Dialog lze zavřít klávesou Escape', true);

  // Záložky + odebrání záznamu.
  await page.$$eval('[data-slot="tabs-trigger"], [role="tab"]', () => {});
  const tabs = await page.$$('[role="tab"], [data-slot="tabs-trigger"]');
  if (tabs.length < 2) throw new Error("Chybí testované záložky");
  await tabs[1].click();
  report(
    'Záložka "Všichni" ukazuje všechny záznamy',
    await page.$eval(
      'body',
      (b) =>
        b.textContent.includes('Marie Dvořáková') &&
        b.textContent.includes('Test Uživatel'),
    ),
  );

  const before = await page.$$eval('[data-slot="table-cell"]', (e) => e.length);
  await page.$$eval('button', (bs) =>
    bs.find((b) => b.textContent.trim() === 'Odebrat')?.click(),
  );
  const after = await page.$$eval('[data-slot="table-cell"]', (e) => e.length);
  report('Tlačítko Odebrat odstraní řádek', after < before);

  // Nové styly prototypu vygenerované Play CDN.
  report(
    'Nový styl prototypu (.proto-panel) má vygenerované CSS',
    await page.evaluate(() => {
      const el = document.querySelector('.proto-panel');
      return el && getComputedStyle(el).padding !== '0px';
    }),
  );

  report(
    'Konzole bez chyb',
    errors.length === 0,
  );
  for (const e of errors) console.log(`  ${e}`);
  for (const w of warnings) console.log(`  ${w}`);

  await page.setViewport({ width: 375, height: 812 });
  report('Mobilní viewport bez horizontálního přetečení stránky',
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await page.close();
  if (failed) throw new Error(`${failed} kontrol selhalo: ${htmlPath}`);
  console.log('Všechny kontroly této kostry prošly (file://).');
}
