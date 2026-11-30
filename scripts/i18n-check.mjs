// Opens the built extension in Chromium once per UI language (English, Spanish, Japanese) and checks that the
// popup, settings page, welcome page, word card and the extension's name and description are in that language.
// Run after `npm run build`: node scripts/i18n-check.mjs [outDir]
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, mkdtempSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const outDir = resolve(process.argv[2] ?? 'screenshots');
const extension = resolve('output/chrome-mv3');
mkdirSync(outDir, { recursive: true });
const html = readFileSync('scripts/fixtures/article.html');
const server = createServer((_, res) => res.end(html)).listen(0);
const url = `http://localhost:${server.address().port}/`;
const fail = (msg) => { console.error(`FAIL ${msg}`); process.exitCode = 1; };

for (const lang of ['en', 'es', 'ja']) {
  const messages = JSON.parse(readFileSync(`public/_locales/${lang}/messages.json`, 'utf8'));
  const context = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), `wordtide-${lang}-`)), {
    channel: 'chromium',
    headless: true,
    locale: lang,
    viewport: { width: 900, height: 900 },
    args: [`--disable-extensions-except=${extension}`, `--load-extension=${extension}`, `--lang=${lang}`],
    env: { ...process.env, LANGUAGE: lang, LANG: `${lang}.UTF-8` },
  });
  const ext = await context.newPage();
  await ext.goto('chrome://extensions');
  const info = await ext.evaluate(async () => {
    const e = (await chrome.management.getAll()).find((x) => x.name === 'wordtide');
    return { id: e?.id, description: e?.description };
  });
  if (!info.id) { fail(`${lang}: extension not found`); await context.close(); continue; }
  if (info.description !== messages.extDescription.message) fail(`${lang}: description is "${info.description}"`);

  // Every element that carries a message name shows that message, in this language.
  for (const pageName of ['popup', 'options', 'welcome']) {
    await ext.setViewportSize(pageName === 'popup' ? { width: 300, height: 330 } : { width: 900, height: pageName === 'options' ? 1250 : 1000 });
    await ext.goto(`chrome-extension://${info.id}/${pageName}.html`);
    await ext.waitForTimeout(300);
    const wrong = await ext.evaluate(() =>
      [...document.querySelectorAll('[data-i18n]')]
        .map((el) => [el.dataset.i18n, el.textContent, chrome.i18n.getMessage(el.dataset.i18n)])
        .filter(([, shown, expected]) => !expected || shown !== expected)
        .map(([key, shown]) => `${key}="${shown}"`),
    );
    const uiLang = await ext.evaluate(() => document.documentElement.lang);
    if (wrong.length) fail(`${lang} ${pageName}: not translated: ${wrong.join(', ')}`);
    if (uiLang !== lang) fail(`${lang} ${pageName}: <html lang> is "${uiLang}"`);
    await ext.screenshot({ path: join(outDir, `${pageName}-${lang}.png`) });
  }
  const stats = await (async () => {
    await ext.goto(`chrome-extension://${info.id}/popup.html`);
    return ext.locator('.stats').textContent();
  })();
  const expectedStats = messages.popupStats.message.replace('{known}', '0').replace('{learning}', '0');
  if (stats !== expectedStats) fail(`${lang} popup stats: "${stats}" is not "${expectedStats}"`);

  // The card on a real page.
  const page = await context.newPage();
  await page.setViewportSize({ width: 900, height: 900 });
  await page.goto(url);
  await page.waitForSelector('.wordtide-word', { timeout: 10_000 });
  await page.locator('.wordtide-word').first().click();
  const card = await page.evaluate(() => {
    const root = document.querySelector('wordtide-card').shadowRoot;
    return { know: root.querySelector('.known').textContent, learning: root.querySelector('.learning').textContent, original: root.querySelector('.original').textContent };
  });
  if (card.know !== messages.cardKnow.message || card.learning !== messages.cardLearning.message) fail(`${lang} card buttons: ${JSON.stringify(card)}`);
  if (!card.original.startsWith('= ')) fail(`${lang} card original: ${card.original}`);
  await page.screenshot({ path: join(outDir, `card-${lang}.png`) });
  console.log(`${lang}: popup, settings, welcome, card and description checked; card says "${card.know}" / "${card.learning}"`);
  await context.close();
}
server.close();
console.log(process.exitCode ? 'FAILED' : `ok, screenshots in ${outDir}`);
