import assert from 'node:assert/strict';
import { chromium, firefox } from 'playwright';
import { preview } from 'vite';

const browser = process.env.FIREFOX ? await firefox.launch() : await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
try {
  const page = await browser.newPage({ viewport: { width: 2600, height: 700 } });
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(server.resolvedUrls.local[0]);
  const one = page.locator('[gs-id="one"]');
  const two = page.locator('[gs-id="two"]');
  await one.waitFor();
  assert.ok(await page.evaluate(() => CSS.supports('width', 'round(down, 100%, 100px)')));
  const read = () => page.evaluate(() => {
    const grid = document.querySelector('.grid-stack').gridstack;
    return [grid.getColumn(), grid.cellWidth(), grid.el.clientWidth];
  });
  console.log(browser.version(), 'initial', await read());
  assert.deepEqual(await read(), [6, 100, 600]);
  const control = await page.addStyleTag({ content: '.panel > .grid-stack { width: 100% }' });
  await page.waitForFunction(() => document.querySelector('.grid-stack').gridstack.getColumn() === 7);
  assert.deepEqual(await read(), [7, 650 / 7, 650]);
  console.log('Control at 650px', await read());
  await control.evaluate(el => el.remove());

  const setWidth = async (width, columns) => {
    await page.locator('#width').fill(String(width));
    await page.waitForFunction(cols => {
      const grid = document.querySelector('.grid-stack').gridstack;
      return grid.getColumn() === cols && grid.cellWidth() === 100;
    }, columns);
    assert.deepEqual(await read(), [columns, 100, columns * 100]);
    assert.equal((await page.locator('.panel').boundingBox()).width, width);
    await page.waitForFunction(() => document.querySelector('[gs-id="one"]').getBoundingClientRect().width === 100 && document.querySelector('[gs-id="two"]').getBoundingClientRect().width === 200);
    assert.equal((await one.boundingBox()).width, 100);
    assert.equal((await one.boundingBox()).height, 80);
    assert.equal((await two.boundingBox()).width, 200);
    assert.equal(await one.innerText(), 'Sales');
    assert.equal(await two.innerText(), 'Traffic');
    console.log(width, await read());
  };
  for (const [w, cols] of [[1200,12], [1000,10], [800,8], [650,6], [699,6],
    [700,7], [2500,24], [1200,12], [650,6]]) await setWidth(w, cols);

  const move = async target => {
    const box = await target.boundingBox();
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 100, y, { steps: 15 });
    await page.mouse.up();
  };
  const start = await one.boundingBox();
  await move(one.locator('.grid-stack-item-content'));

  await one.and(page.locator('[gs-x="1"]')).waitFor();
  assert.equal((await one.boundingBox()).x, start.x + 100);
  await move(one.locator('.ui-resizable-se'));
  await one.and(page.locator('[gs-w="2"]')).waitFor();
  await page.waitForFunction(() => document.querySelector('[gs-id="one"]').getBoundingClientRect().width === 200);
  const snapshots = await page.evaluate(() => {
    const grid = document.querySelector('.grid-stack').gridstack;
    const save = () => grid.save(true, false, undefined, grid.getColumn());
    const data = save();
    grid.removeAll();
    const empty = grid.getGridItems().length;
    grid.load(structuredClone(data));
    return [data, empty, save()];
  });
  console.log(snapshots);
  assert.equal(snapshots[1], 0);
  assert.deepEqual(snapshots[0], snapshots[2]);
  assert.equal(snapshots[0].length, 2);
  assert.equal((await one.boundingBox()).width, 200);
  assert.equal(await one.innerText(), 'Sales');
  assert.equal(await two.innerText(), 'Traffic');
  assert.equal((await one.boundingBox()).x, start.x + 100);
  await page.locator('#width').fill('80');
  await page.waitForFunction(() => document.querySelector('.grid-stack').gridstack.getColumn() === 1);
  assert.deepEqual(await read(), [1, 100, 100]);
  assert.equal(await page.locator('.panel').evaluate(el => el.scrollWidth), 100);
  assert.equal(await one.innerText(), 'Sales');
  assert.equal(await two.innerText(), 'Traffic');
  console.log('At 80px, one scrollable column', await read());
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
