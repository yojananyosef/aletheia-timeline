import { chromium } from '@playwright/test';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.goto('http://localhost:3000/timeline', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2000);
await page.waitForSelector('text=BIBLICAL');
await page.waitForTimeout(500);
// check viewport fit
let viewport = await page.evaluate(() => {
  return { vw: window.innerWidth, vh: window.innerHeight, docH: document.documentElement.scrollHeight, bodyH: document.body.scrollHeight };
});
console.log('viewport', viewport);
let erasBox = await page.evaluate(() => {
  const el = document.querySelector('div.max-w-7xl');
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { top: r.top, bottom: r.bottom, height: r.height, windowH: window.innerHeight };
});
console.log('erasBox', erasBox);
let isOverflowing = erasBox ? erasBox.bottom > viewport.vh : null;
console.log('isOverflowing (bottom > vh)', isOverflowing);
// screenshot before hover
await page.screenshot({ path: '/tmp/eras-before.png', fullPage: false });
console.log('before screenshot');
// hover first era card
const eraCard = page.locator('div.group').first();
await eraCard.hover();
await page.waitForTimeout(800);
let style = await page.evaluate(() => {
  const el = document.querySelector('div.group');
  const s = window.getComputedStyle(el);
  return { transform: s.transform, boxShadow: s.boxShadow };
});
console.log('eraCard hover style', style);
await page.screenshot({ path: '/tmp/eras-hover.png', fullPage: false });
console.log('hover screenshot');
await browser.close();
if (isOverflowing) {
  console.log('FAIL: still overflowing');
  process.exit(1);
} else {
  console.log('PASS: fits viewport');
  process.exit(0);
}
