// Renders nawawi-results.html to a 1080x1350 PNG and an A4 PDF.
// Usage: node render.cjs   (needs Playwright + Chromium and internet for Google Fonts)
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

(async () => {
const here = __dirname;
const html = pathToFileURL(path.join(here, 'nawawi-results.html')).href + '?export';
const outPng = path.join(here, 'nawawi-results-1080x1350.png');
const outPdf = path.join(here, 'nawawi-results-A4.pdf');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
await page.goto(html, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
const fonts = await page.evaluate(() => ({
  amiri: document.fonts.check('700 40px Amiri', 'مبروك'),
  cairo: document.fonts.check('800 40px Cairo', 'سامح'),
  kufi: document.fonts.check('600 40px "Reem Kufi"', 'المركز'),
}));
console.log('fonts loaded:', fonts);
if (!fonts.amiri || !fonts.cairo || !fonts.kufi) throw new Error('Google Fonts did not load');

const overflow = await page.evaluate(() => {
  const p = document.querySelector('.poster').getBoundingClientRect();
  const bad = [];
  document.querySelectorAll('.poster *').forEach((el) => {
    if (el.closest('.frame') || el.classList.contains('pattern') || el.classList.contains('sparkle')) return;
    const r = el.getBoundingClientRect();
    if (r.width && (r.left < p.left + 40 || r.right > p.right - 40 || r.bottom > p.bottom - 40 || r.top < p.top + 40))
      bad.push(el.className || el.tagName);
  });
  return { height: p.height, bad };
});
console.log('layout check:', overflow);

await page.locator('.poster').screenshot({ path: outPng });
console.log('PNG ->', outPng);

await page.emulateMedia({ media: 'print' });
await page.pdf({ path: outPdf, format: 'A4', printBackground: true, preferCSSPageSize: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
console.log('PDF ->', outPdf);
await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
