import { chromium } from '@playwright/test';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();

// captura console
page.on('console', msg => console.log('PAGE LOG:', msg.text()));

await page.goto('http://localhost:3000/timeline', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2000);

// verifica si está en vista eras
let erasVisible = await page.locator('text=BIBLICAL').count();
console.log('erasVisible', erasVisible);

if (erasVisible > 0) {
  console.log('En vista ERAS, clickeando primer periodo...');
  // click primer botón de periodo (01 - FIRST GENERATION)
  const firstPeriodBtn = page.locator('button:has-text("01 - FIRST GENERATION")').first();
  if (await firstPeriodBtn.count() > 0) {
    await firstPeriodBtn.click();
    console.log('clicked first period');
  } else {
    // fallback: click cualquier button con Chevron
    const anyBtn = page.locator('button').first();
    await anyBtn.click();
    console.log('clicked fallback button');
  }
  await page.waitForTimeout(2000);
}

// ahora debe estar en timeline, verifica TimeScale
let timeScaleText = await page.locator('text=/BC|AD/').last().textContent().catch(()=>null);
console.log('TimeScale initial:', timeScaleText);

// obtener currentYear del DOM via evaluate
let initialYear = await page.evaluate(() => {
  // busca el elemento del TimeScale que muestra año
  const el = document.querySelector('.tabular-nums');
  return el ? el.textContent : null;
});
console.log('initialYear via evaluate:', initialYear);

// obtener container y hacer scroll
let scrollInfoBefore = await page.evaluate(() => {
  const c = document.querySelector('[class*="overflow-x-auto"]');
  if (!c) return null;
  return { scrollLeft: c.scrollLeft, scrollWidth: c.scrollWidth, offsetWidth: c.offsetWidth, scrollWidthMinus: c.scrollWidth - c.offsetWidth };
});
console.log('scrollInfoBefore', scrollInfoBefore);

// intenta drag via scrollLeft
let afterYear = null;
let afterProgress = null;
try {
  await page.evaluate(() => {
    const c = document.querySelector('[class*="overflow-x-auto"]');
    if (c) {
      c.scrollLeft = c.scrollWidth / 2;
      c.dispatchEvent(new Event('scroll', { bubbles: true }));
      // también dispara wheel?
    }
  });
  await page.waitForTimeout(1000);
  afterYear = await page.evaluate(() => {
    const el = document.querySelector('.tabular-nums');
    return el ? el.textContent : null;
  });
  afterProgress = await page.evaluate(() => {
    const c = document.querySelector('[class*="overflow-x-auto"]');
    if (!c) return null;
    const denom = c.scrollWidth - c.offsetWidth;
    return denom > 0 ? c.scrollLeft / denom : 0;
  });
  console.log('afterYear via scroll to middle:', afterYear, 'progress', afterProgress);

  // también prueba via mouse drag
  // usa page.mouse para drag horizontal
  const container = page.locator('[class*="overflow-x-auto"]').first();
  const box = await container.boundingBox();
  if (box) {
    console.log('container box', box);
    // drag from center to left
    await page.mouse.move(box.x + box.width/2, box.y + box.height/2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width/2 - 300, box.y + box.height/2, { steps: 20 });
    await page.mouse.up();
    await page.waitForTimeout(1500);
    let dragYear = await page.evaluate(() => {
      const el = document.querySelector('.tabular-nums');
      return el ? el.textContent : null;
    });
    console.log('after mouse drag year:', dragYear);
  }

  // prueba scroll to end
  await page.evaluate(() => {
    const c = document.querySelector('[class*="overflow-x-auto"]');
    if (c) {
      c.scrollLeft = c.scrollWidth;
      c.dispatchEvent(new Event('scroll', { bubbles: true }));
    }
  });
  await page.waitForTimeout(1000);
  let endYear = await page.evaluate(() => {
    const el = document.querySelector('.tabular-nums');
    return el ? el.textContent : null;
  });
  console.log('endYear via scroll to end:', endYear);

} catch (e) {
  console.error('eval error', e);
}

// también inspecciona todos los ids
let ids = await page.evaluate(() => {
  return Array.from(document.querySelectorAll('[id^="event-"]')).slice(0,5).map(el => el.id);
});
console.log('sample event ids', ids);

await page.screenshot({ path: '/tmp/qa-timeline.png', fullPage: true });
console.log('screenshot saved to /tmp/qa-timeline.png');

await browser.close();

if (initialYear === afterYear) {
  console.log('BUG CONFIRMED: year did not change after scroll');
  process.exit(2);
} else {
  console.log('PASS: year changed from', initialYear, 'to', afterYear);
  process.exit(0);
}
