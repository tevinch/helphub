import assert from 'node:assert/strict';
import { chromium, firefox } from 'playwright';
import { preview } from 'vite';

const browser = process.env.FIREFOX ? await firefox.launch() : await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
try {
  console.log(browser.browserType().name(), browser.version());
  const page = await browser.newPage({ viewport: { width: 390, height: 400 } });
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const input = page.locator('#place');
  const box = page.locator('#choices');
  const list = page.locator('.results');
  const setHeight = height => page.setViewportSize({ width: 390, height });
  const scroll = y => page.evaluate(top => window.scrollTo(0, top), y);

  async function check(side, height, count) {
    await page.waitForFunction(({ side, height }) => {
      const box = document.querySelector('#choices');
      const panel = document.querySelector('.results')?.getBoundingClientRect();
      const anchor = document.querySelector('#place').getBoundingClientRect();
      if (!panel || box.dataset.side !== side || panel.height !== height) return false;
      const gap = side === 'top' ? anchor.top - panel.bottom : panel.top - anchor.bottom;
      return Math.abs(gap - 4) <= 1;
    }, { side, height });
    assert.equal(await list.locator('button').count(), count);
    const panel = await list.boundingBox();
    const field = await input.boundingBox();
    const viewport = page.viewportSize();
    assert.equal(panel.width, field.width);
    assert.ok(panel.x >= 8 && panel.x + panel.width <= viewport.width - 8);
    assert.ok(panel.y >= 8 && panel.y + panel.height <= viewport.height - 8);
    console.log(`${side} ${height}px, ${count} results`);
  }

  for (const natural of [true, false]) {
    console.log(natural ? 'Natural height' : 'Reserved space');
    await page.goto(server.resolvedUrls.local[0] + (natural ? '?natural' : ''));
    await input.click();
    await check('top', 200, 10);
    await input.pressSequentially('Ky');
    await check(natural ? 'bottom' : 'top', 36, 1);
    await input.clear();
    await check(natural ? 'bottom' : 'top', natural ? 76 : 200, 10);
  }

  const selected = async city => {
    assert.equal(await page.locator('output').textContent(), 'Selected city: ' + city);
    assert.equal(await input.inputValue(), '');
    assert.ok(await input.evaluate(el => el === document.activeElement));
  };
  await input.fill('Lima');
  await check('top', 36, 1);
  await list.getByText('Lima').click();
  await selected('Lima');
  await check('top', 200, 10);

  await input.fill('zz');
  await check('top', 36, 0);
  assert.equal(await list.innerText(), 'No matches');
  await input.fill('Ky');
  await check('top', 36, 1);
  await setHeight(600);
  await check('bottom', 36, 1);
  await input.clear();
  await check('bottom', 200, 10);
  await setHeight(400);
  await check('top', 200, 10);
  await scroll(180);
  await check('bottom', 200, 10);
  await scroll(0);
  await check('top', 200, 10);
  await input.pressSequentially('Mad');
  await check('top', 36, 1);
  await input.press('ArrowDown');
  await page.keyboard.press('Enter');
  await selected('Madrid');
  await check('top', 200, 10);

  await scroll(112);
  await setHeight(300);
  await check('top', 148, 10);
  await input.fill('Den');
  await check('top', 36, 1);
  await input.clear();
  await check('top', 148, 10);
  await scroll(180);
  await setHeight(260);
  await check('bottom', 116, 10);
  assert.ok(await list.evaluate(el => el.scrollHeight > el.clientHeight));
  await list.getByText('Utrecht').click();
  await selected('Utrecht');
  assert.ok(await list.evaluate(el => el.scrollTop > 0));
  await input.press('ArrowDown');
  assert.equal(await list.evaluate(el => el.scrollTop), 0);
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Berlin');
  await page.keyboard.press('Escape');
  await box.waitFor({ state: 'detached' });

  await setHeight(400);
  await scroll(0);
  await input.click();
  await selected('Utrecht');
  await check('top', 200, 10);
  await input.fill('Den');
  await check('top', 36, 1);
  const empty = await box.boundingBox();
  assert.equal(empty.height, 200);
  const x = empty.x + 20;
  const y = empty.y + 20;
  assert.ok(await page.evaluate(({ x, y }) =>
    !document.elementFromPoint(x, y).closest('.choice-portal'), { x, y }));
  await page.mouse.click(x, y);
  await box.waitFor({ state: 'detached' });
  assert.equal(await input.inputValue(), 'Den');
  assert.deepEqual(errors, []);
  console.log('Selection, scroll, resize, dismissal and reopening passed.');
} finally {
  await browser.close();
  await server.close();
}
