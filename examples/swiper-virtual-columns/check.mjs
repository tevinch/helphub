import assert from 'node:assert/strict';
import { chromium, firefox } from 'playwright';
import { preview } from 'vite';

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
const engine = process.env.FIREFOX ? firefox : chromium;
let browser;
try {
  browser = await engine.launch();
  const page = await browser.newPage({ viewport: { width: 1000, height: 770 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(15000);
  await page.goto(server.resolvedUrls.local[0]);
  const list = page.locator('#list');
  const resize = width => page.setViewportSize({ width, height: 770 });
  async function jump(index) {
    await page.locator('#target').fill(String(index));
    await page.locator('form button').first().click();
  }

  let maxMounted = 0;
  async function check(index, rows, first = Math.floor(index / rows)) {
    const visible = rows === 2 ? 3 : 2;
    const count = Math.ceil(10001 / rows);
    first = Math.min(first, count - visible);
    await page.waitForFunction(({ index, rows, first }) => {
      const root = document.querySelector('.virtual-columns');
      const instance = root?.swiper;
      return instance?.activeIndex === first && !instance.animating &&
        instance.width === root.clientWidth &&
        root.querySelector('[aria-current="true"]')?.dataset.item === String(index) &&
        document.querySelector('output').textContent.endsWith('of ' + rows);
    }, { index, rows, first });

    const snapshot = await list.evaluate(host => {
      const root = host.querySelector('.virtual-columns');
      const view = root.getBoundingClientRect();
      const cards = [...root.querySelectorAll('[data-item]')].map(node => {
        const box = node.getBoundingClientRect();
        return {
          i: Number(node.dataset.item), label: node.textContent,
          current: node.getAttribute('aria-current') === 'true',
          inert: node.parentElement.inert,
          x: box.left - view.left, y: box.top - view.top,
          width: box.width, height: box.height,
        };
      });
      return {
        cards, width: view.width, height: view.height,
        columns: root.swiper.virtual.slides.length,
        cache: Object.keys(root.swiper.virtual.cache).length,
      };
    });
    const { cards, width, height } = snapshot;
    assert.equal(snapshot.columns, count);
    assert.equal(snapshot.cache, 0);
    assert.ok(cards.length <= (visible + 2) * rows);
    maxMounted = Math.max(maxMounted, cards.length);
    assert.equal(new Set(cards.map(c => c.i)).size, cards.length);
    assert.deepEqual(cards.filter(c => c.current).map(c => c.i), [index]);
    const inside = cards.filter(c => c.x >= -1 && c.x + c.width <= width + 1);
    const expected = Array.from({ length: Math.min(visible * rows, 10001 - first * rows) },
      (_, n) => first * rows + n);
    assert.deepEqual(inside.map(c => c.i), expected);
    const colWidth = (width - 12 * (visible - 1)) / visible;
    const rowHeight = (height - 12 * (rows - 1)) / rows;
    for (const c of cards) {
      assert.equal(c.label, 'Sample ' + c.i);
      assert.equal(c.inert, !expected.includes(c.i));
      assert.ok(Math.abs(c.x - (Math.floor(c.i / rows) - first) * (colWidth + 12)) < 1.5);
      assert.ok(Math.abs(c.y - (c.i % rows) * (rowHeight + 12)) < 1);
      assert.ok(Math.abs(c.width - colWidth) < 1 && Math.abs(c.height - rowHeight) < 1);
    }
    assert.equal(await page.locator('output').textContent(),
      'Item ' + index + ' / 10000 · Row ' + (index % rows + 1) + ' of ' + rows);
  }

  await check(0, 2);
  await jump(7317);
  await check(7317, 2);
  await page.click('#prev');
  await check(7316, 2);
  await page.click('#next');
  for (const width of [860, 390, 560, 980, 410, 900]) {
    const previous = await list.evaluateHandle(el => el.firstElementChild.swiper);
    const oldWidth = await list.evaluate(el => el.clientWidth);
    await resize(width);
    const newWidth = await list.evaluate(el => el.clientWidth);
    await check(7317, newWidth < 640 ? 1 : 2);
    const changed = (oldWidth < 640) !== (newWidth < 640);
    assert.equal(await previous.evaluate(sw => Boolean(sw.destroyed)), changed);
    await previous.dispose();
  }
  await jump(9998);
  await check(9998, 2);
  await page.click('#next');
  await check(9999, 2);
  await page.click('#last');
  await check(10000, 2);
  assert.equal(await page.isDisabled('#next'), true);
  await resize(420);
  await check(10000, 1);
  await resize(940);
  await check(10000, 2);

  const box = await list.boundingBox();
  const x = box.x + box.width * 0.3;
  const y = box.y + 50;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + box.width * 0.26, y, { steps: 9 });
  await page.mouse.up();
  await check(9994, 2);
  await resize(450);
  await check(9994, 1);
  await jump(0);
  await check(0, 1);
  assert.equal(await page.isDisabled('#prev'), true);
  assert.deepEqual(errors, []);
  console.log(engine.name(), browser.version(), 'passed. Most mounted cards observed:', maxMounted);
} finally {
  await browser?.close();
  await server.close();
}
