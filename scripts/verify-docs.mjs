#!/usr/bin/env node
// Functional checks for the bundled docs-template, served by dev or preview.
// Usage: node scripts/verify-docs.mjs http://localhost:5173
import puppeteer from 'puppeteer-core';
const base = process.argv[2] ?? 'http://localhost:5173';
const chrome = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
let browser;
const errors = [];
const check = (ok, message) => { if (!ok) throw new Error(message); console.log(`PASS ${message}`); };
try {
  browser = await puppeteer.launch({ executablePath: chrome, headless: true });
  const page = await browser.newPage();
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const visit = async (route, heading) => {
    await page.goto(`${base.replace(/\/$/, '')}/#/${route}`, { waitUntil: 'networkidle0' });
    await page.waitForFunction(text => document.querySelector('h1')?.textContent === text, {}, heading);
  };
  await visit('komponenty', 'Komponenty');
  await page.type('[data-testid="search"]', 'button');
  check(await page.$eval('[data-testid="search-results"]', e => e.textContent.includes('Button') && !e.textContent.includes('Input')), 'Hledání filtruje komponenty');
  await page.click('[data-testid="search-results"] a');
  await page.waitForSelector('[data-testid="prop-variant"]');
  await page.select('[data-testid="prop-variant"]', 'outline');
  await page.select('[data-testid="prop-size"]', 'sm');
  await page.click('[data-testid="prop-disabled"]');
  await page.waitForSelector('[data-testid="live-demo"] button:disabled');
  check(true, 'disabled blokuje živé tlačítko');
  await page.click('[data-testid="tab-Kód"]');
  check(await page.$eval('main pre', e => ['outline', 'sm', 'disabled={true}'].every(s => e.textContent.includes(s))), 'Kód odpovídá zvoleným props');
  await page.click('[data-testid="tab-Props"]');
  check(await page.$eval('[data-testid="props-table"]', e => ['variant', 'size', 'disabled', 'className'].every(s => e.textContent.includes(s))), 'Props tabulka obsahuje katalogové i společné props');
  await page.click('[data-testid="shared-link-className"]');
  await page.waitForFunction(() => document.querySelector('h1')?.textContent === 'Společné props');
  check(await page.evaluate(() => location.hash === '#/props/className' && Boolean(document.querySelector('[data-testid="shared-prop-className"]'))), 'Společná prop má trvalou kotvu a odkaz z tabulky');
  check(await page.$eval('[data-testid="shared-prop-className"]', e => e.textContent.includes('Button')), 'Společná prop uvádí komponenty, které ji používají');
  await page.goto(`${base.replace(/\/$/, '')}/#/props/value`, { waitUntil: 'networkidle0' });
  await page.waitForFunction(() => document.querySelector('h1')?.textContent === 'Společné props');
  check(await page.$eval('[data-testid="shared-prop-value"]', e => e.getBoundingClientRect().top < innerHeight), 'Přímý odkaz na společnou prop odroluje na kotvu');
  await visit('tokeny', 'Tokeny');
  await page.waitForFunction(() => document.querySelector('[data-testid="token-background"]')?.textContent.trim());
  const light = await page.$eval('[data-testid="token-background"]', e => e.textContent);
  await page.click('[data-testid="theme-toggle"]');
  await page.waitForFunction(old => document.querySelector('[data-testid="token-background"]')?.textContent !== old, {}, light);
  check(true, 'Tokeny reagují na změnu skinu');
  await visit('hriste', 'Hřiště');
  await page.select('[data-testid="prop-size"]', 'lg');
  await page.waitForFunction(() => document.querySelector('main pre')?.textContent.includes('size={"lg"}'));
  check(true, 'Playground aktualizuje kód');
  await page.setViewport({ width: 375, height: 812 });
  await page.click('[aria-label="Navigace"]');
  check(await page.$eval('aside', e => getComputedStyle(e).display !== 'none'), 'Mobilní menu lze otevřít');
  await page.click('aside a[href="#/komponenty"]');
  await page.waitForFunction(() => document.querySelector('h1')?.textContent === 'Komponenty');
  check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Mobilní stránka nepřetéká');
  check(errors.length === 0, `Konzole bez chyb${errors.length ? ': ' + errors.join('; ') : ''}`);
} catch (error) {
  console.error(`verify:docs selhal: ${error.message}`);
  process.exitCode = 1;
} finally { await browser?.close(); }
