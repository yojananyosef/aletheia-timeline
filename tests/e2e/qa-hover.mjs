import { chromium } from '@playwright/test';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.goto('http://localhost:3000/timeline', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2000);
let erasVisible = await page.locator('text=BIBLICAL').count();
if (erasVisible > 0) {
  const btn = page.locator('button:has-text("01 - FIRST GENERATION")').first();
  if (await btn.count() > 0) await btn.click();
  await page.waitForTimeout(2000);
}
// wait for cards
await page.waitForSelector('[data-aida="interest"]');
await page.waitForTimeout(1000);
// before hover screenshot
await page.screenshot({ path: '/tmp/hover-before.png', fullPage: false });
console.log('before screenshot /tmp/hover-before.png');
// hover first card interest section
const card = page.locator('[data-aida="interest"]').first();
await card.hover();
await page.waitForTimeout(1000);
await page.screenshot({ path: '/tmp/hover-after.png', fullPage: false });
console.log('after screenshot /tmp/hover-after.png');
// check computed style for transform and box-shadow
let styleBefore = await page.evaluate(() => {
  const el = document.querySelector('[data-aida="interest"]');
  const s = window.getComputedStyle(el);
  return { transform: s.transform, boxShadow: s.boxShadow, rect: el.getBoundingClientRect() };
});
console.log('style before (should be after hover? actually after hover) ', styleBefore);
// also check container overflow
let containerOverflow = await page.evaluate(() => {
  const c = document.querySelector('[class*="overflow-x-auto"]');
  const s = window.getComputedStyle(c);
  return { overflowX: s.overflowX, overflowY: s.overflowY, rect: c.getBoundingClientRect() };
});
console.log('container overflow', containerOverflow);
await browser.close();
console.log('done');
