import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

const avery = { userId: 'u-14', userName: 'Avery Kim', userRole: 'Editor', project: 'Spring catalog' };
const robin = { userId: 'u-29', userName: 'Robin Ng', userRole: 'Reviewer', project: 'Spring catalog' };
const blank = { userId: null, userName: '', userRole: '', project: 'Spring catalog' };

async function serve(t) {
  const dist = resolve(process.env.EXAMPLE_DIST || 'dist/user-selection/browser');
  const server = createServer(async (request, response) => {
    const path = new URL(request.url, 'http://127.0.0.1').pathname;
    if (path === '/favicon.ico') {
      response.writeHead(204).end();
      return;
    }
    const file = path === '/' ? 'index.html' : path.slice(1);
    if (!/^[a-zA-Z0-9_-]+\.(html|js|css)$/.test(file)) {
      response.writeHead(404).end();
      return;
    }
    try {
      const contentType = { html: 'text/html', js: 'text/javascript', css: 'text/css' }[file.split('.').at(-1)];
      response.setHeader('Content-Type', contentType);
      response.end(await readFile(resolve(dist, file)));
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((ready, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', ready);
  });
  t.after(() => { server.closeAllConnections(); server.close(); });
  return `http://127.0.0.1:${server.address().port}`;
}

async function visit(t) {
  const url = await serve(t);
  const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || undefined });
  t.after(() => browser.close());
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  await page.route('**/*', route => {
    return new URL(route.request().url()).origin === url ? route.continue() : route.abort();
  });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  assert.equal((await page.goto(url)).status(), 200);
  const picker = page.getByRole('combobox', { name: /Assignee/ });
  await picker.waitFor();
  return { page, picker, errors };
}

async function read(page, element) {
  return JSON.parse(await page.locator(`#${element}`).textContent());
}

async function waitForWriteCount(page, count) {
  await page.waitForFunction(expected => {
    return JSON.parse(document.querySelector('#writes').textContent).length >= expected;
  }, count);
}

async function choose(picker, page, name) {
  await picker.click();
  await page.getByRole('option', { name, exact: true }).click();
  await page.getByRole('listbox').waitFor({ state: 'hidden' });
}

test('a Material selection makes one complete write and preserves the native form workflow', async t => {
  const { page, picker, errors } = await visit(t);
  const save = page.getByRole('button', { name: 'Save assignment' });
  const requiredError = page.getByText('Choose an assignee.', { exact: true });
  assert.deepEqual(await read(page, 'assignment'), blank);
  assert.deepEqual(await read(page, 'field-state'), { invalid: true, touched: false, dirty: false, disabled: false });
  assert.equal(await requiredError.isVisible(), false);
  await save.click();
  await requiredError.waitFor();
  assert.equal(await picker.getAttribute('aria-invalid'), 'true');
  assert.equal(await read(page, 'submitted'), null);
  assert.equal((await read(page, 'field-state')).dirty, false);
  assert.deepEqual(await read(page, 'writes'), []);

  await choose(picker, page, 'Avery Kim');
  await waitForWriteCount(page, 1);
  assert.deepEqual(await read(page, 'writes'), [avery], 'the mouse choice performs exactly one complete write');
  assert.deepEqual(await read(page, 'assignment'), avery);
  assert.match(await picker.innerText(), /Avery Kim/);
  assert.deepEqual(await read(page, 'field-state'), { invalid: false, touched: true, dirty: true, disabled: false });
  assert.equal(await requiredError.isVisible(), false);

  await picker.press('Enter');
  await page.getByRole('listbox').waitFor();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await page.getByRole('listbox').waitFor({ state: 'hidden' });
  await waitForWriteCount(page, 2);
  assert.deepEqual(await read(page, 'writes'), [avery, robin], 'the keyboard choice performs exactly one complete write');
  assert.match(await picker.innerText(), /Robin Ng/);
  await save.click();
  await page.waitForFunction(() => document.querySelector('#submitted').textContent !== 'null');
  assert.deepEqual(await read(page, 'submitted'), robin);
  assert.deepEqual(await read(page, 'writes'), [avery, robin], 'submitting does not repeat the writes');

  await page.getByRole('button', { name: 'Disable picker' }).click();
  await page.waitForFunction(() => document.querySelector('mat-select').getAttribute('aria-disabled') === 'true');
  assert.equal((await read(page, 'field-state')).disabled, true);
  const bounds = await picker.boundingBox();
  await page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await picker.press('Enter');
  assert.equal(await page.getByRole('listbox').count(), 0);
  assert.deepEqual(await read(page, 'writes'), [avery, robin]);
  await page.getByRole('button', { name: 'Enable picker' }).click();
  await choose(picker, page, 'Avery Kim');
  await waitForWriteCount(page, 3);
  assert.deepEqual(await read(page, 'writes'), [avery, robin, avery]);

  await page.getByRole('button', { name: 'Reset picker' }).click();
  await waitForWriteCount(page, 4);
  assert.deepEqual(await read(page, 'assignment'), blank);
  assert.deepEqual(await read(page, 'field-state'), { invalid: true, touched: false, dirty: false, disabled: false });
  assert.equal(await requiredError.isVisible(), false);
  assert.equal((await picker.innerText()).trim(), '');
  assert.deepEqual(await read(page, 'writes'), [avery, robin, avery, blank]);

  await page.getByRole('button', { name: 'Load Robin from the model' }).click();
  await waitForWriteCount(page, 5);
  assert.match(await picker.innerText(), /Robin Ng/);
  assert.deepEqual(await read(page, 'field-state'), { invalid: false, touched: false, dirty: false, disabled: false });
  assert.deepEqual(await read(page, 'writes'), [avery, robin, avery, blank, robin]);
  await choose(picker, page, 'Avery Kim');
  await waitForWriteCount(page, 6);
  assert.deepEqual(await read(page, 'writes'), [avery, robin, avery, blank, robin, avery]);
  assert.deepEqual(errors, []);
});
