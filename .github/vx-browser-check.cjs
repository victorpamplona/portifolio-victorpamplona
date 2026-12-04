const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

const origin = 'http://127.0.0.1:8765';
const brokenGlyphs = /[\u2190-\u21ff\u2600-\u27bf\ufe0f\u{1f000}-\u{1faff}]/u;
const arrowPaths = /M5 12h14M13 6l6 6-6 6|M19 12H5m7-7-7 7 7 7|M5 12h14m-7-7 7 7-7 7|M5 19 19 5M8 5h11v11|M19 12H5M12 19l-7-7 7-7|M7 17L17 7M8 7h9v9/;
const cases = ['as-beauty', 'dra-siglena', 'marcelo-neto-advocacia', 'vanessa-antunes', 'vitoria-pamplona', 'cp-volei'];

async function selected(page, index) {
  await page.waitForFunction(index => {
    const active = document.querySelector('[data-project-active]');
    const picker = document.querySelector('[data-project-jump][aria-current="true"]');
    const viewport = document.querySelector('.projects-carousel__viewport');
    const slides = [...viewport.querySelectorAll('.project-card--carousel')];
    const target = Math.min(slides[index].offsetLeft - slides[0].offsetLeft, viewport.scrollWidth - viewport.clientWidth);
    return active === slides[index] && picker?.dataset.projectJump === String(index) && Math.abs(target - viewport.scrollLeft) < 3;
  }, index);
}

async function verify(browser, options, reduced) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
  await page.goto(origin, { waitUntil: 'domcontentloaded' });

  const labels = await page.locator('a, button').allTextContents();
  assert(labels.every(t => !brokenGlyphs.test(t)), 'Arrow or emoji in homepage control');
  assert(!arrowPaths.test(await page.content()), 'Arrow SVG in homepage');

  await page.locator('#case-as-beauty').evaluate(el => el.scrollIntoView({behavior:'instant'}));
  await page.waitForFunction(() => [...document.querySelectorAll('.vx-case [data-project-image]')].every(img =>
    img.complete && img.naturalWidth && !img.classList.contains('vx-project-image-pending')
  ));
  await page.evaluate(() => {
    const gallery = document.querySelector('[data-projects-carousel]');
    window.scrollTo({ top: window.scrollY + gallery.getBoundingClientRect().top - window.innerHeight - 320, behavior: 'instant' });
  });
  await page.waitForFunction(() => [...document.querySelectorAll('[data-projects-carousel] [data-project-image]')].every(img =>
    img.complete && img.naturalWidth && !img.classList.contains('vx-project-image-pending')
  ));
  assert(await page.locator('[data-projects-carousel]').evaluate(el => el.getBoundingClientRect().top > innerHeight), 'Expected images ready before gallery is visible');

  await selected(page, 0);
  await page.getByRole('button', { name: 'Dra. Vanessa', exact: true }).click();
  await selected(page, 1);
  await page.getByRole('button', { name: 'Próximo projeto' }).click();
  await selected(page, 2);
  await page.getByRole('button', { name: 'Escola CP Vôlei', exact: true }).click();
  await selected(page, 3);
  assert.equal(await page.getByRole('button', { name: 'Próximo projeto' }).getAttribute('aria-disabled'), 'true');

  const viewport = page.locator('.projects-carousel__viewport');
  await viewport.evaluate(el => el.scrollTo({ left: 0, behavior: 'instant' }));
  await selected(page, 0);
  await viewport.focus();
  await page.keyboard.press('ArrowRight');
  await selected(page, 1);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), 'Unexpected horizontal document overflow');

  for (const name of cases) {
    const response = await page.request.get(origin + '/' + name + '.html');
    assert(response.ok(), name);
    const html = await response.text();
    assert(!brokenGlyphs.test(html) && !arrowPaths.test(html), 'Arrow or emoji in ' + name);
    assert(/<img\b[^>]*src="assets\/images\/projects\/[^"]+"[^>]*loading="eager"/.test(html), 'Capture still delayed in '+name);
  }

  assert.deepEqual(errors, []);
  await context.close();
}

(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/google-chrome',
    chromiumSandbox: true,
    args: ['--disable-gpu', '--no-first-run'],
  });
  try {
    await verify(browser, { viewport: { width: 1440, height: 900 } }, false);
    console.log('Desktop: images ready before view, controls, project picks, keyboard and case pages passed.');
    await verify(browser, {
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      hasTouch: true,
      isMobile: true,
    }, true);
    console.log('Mobile dimensions: responsive flow, images, controls, selection and reduced motion passed.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });