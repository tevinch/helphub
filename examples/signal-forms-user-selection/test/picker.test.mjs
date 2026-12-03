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
  const picker = page.locator('form').getByRole('combobox', { name: /Assignee/ });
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

test('async options write the selected record to its stable row and survive fresh results', async t => {
  const { page, errors } = await visit(t);
  const second = page.getByRole('region', { name: 'Second post' });
  await second.waitFor({ timeout: 1500 });
  const search = second.getByRole('searchbox', { name: 'Search assignees' });
  const picker = second.getByRole('combobox', { name: /Assignee/ });
  const searchFor = async (query, name) => {
    await search.fill(query);
    await second.getByText(`Results for "${query}"`, { exact: true }).waitFor();
    await choose(picker, page, name);
  };
  await searchFor('Avery', 'Avery Kim');
  await page.waitForFunction(() => JSON.parse(document.querySelector('#post-writes').textContent).length === 1);
  let posts = await read(page, 'posts');
  assert.equal(posts[0].assignee, null);
  assert.deepEqual(posts[1].assignee, { id: 'u-14', name: 'Avery Kim', role: 'Editor' });
  await search.fill('Robin');
  await second.getByText('Results for "Robin"', { exact: true }).waitFor();
  assert.match(await picker.innerText(), /Avery Kim/);
  assert.deepEqual(await read(page, 'posts'), posts);
  await choose(picker, page, 'Robin Ng');
  const retainedPicker = await picker.elementHandle();
  await page.getByRole('button', { name: 'Remove first post' }).click();
  await page.getByRole('region', { name: 'First post' }).waitFor({ state: 'detached' });
  assert.equal(await picker.evaluate((current, previous) => current === previous, retainedPicker), true);
  await retainedPicker.dispose();
  assert.match(await picker.innerText(), /Robin Ng/);
  await searchFor('Avery', 'Avery Kim');
  await page.waitForFunction(() => JSON.parse(document.querySelector('#post-writes').textContent).length === 3);
  posts = await read(page, 'posts');
  assert.equal(posts.length, 1);
  assert.equal(posts[0].id, 'second');
  assert.deepEqual(posts[0].assignee, { id: 'u-14', name: 'Avery Kim', role: 'Editor' });
  assert.deepEqual((await read(page, 'post-writes')).map(write => [write.id, write.assignee.id]), [
    ['second', 'u-14'], ['second', 'u-29'], ['second', 'u-14'],
  ]);
  assert.deepEqual(errors, []);
});

test('Material Datepicker syncs with a date-only model and retains native field state', async t => {
  const { page, errors } = await visit(t);
  const section = page.getByRole('region', { name: 'Review deadline' });
  await section.waitFor({ timeout: 1500 });
  const input = section.getByRole('textbox', { name: 'Review date' });
  const toggle = section.getByRole('button', { name: 'Open calendar' });
  assert.deepEqual(await read(page, 'date-state'), { invalid: true, touched: false, dirty: false, disabled: false });
  await input.focus();
  await input.press('Tab');
  await section.getByText('Choose a review date.', { exact: true }).waitFor();
  assert.equal((await read(page, 'date-state')).touched, true);
  await toggle.click();
  await page.getByRole('button', { name: 'December 15, 2026', exact: true }).click();
  assert.equal(await read(page, 'date-value'), '2026-12-15');
  assert.deepEqual(await read(page, 'date-writes'), ['2026-12-15']);
  assert.deepEqual(await read(page, 'date-state'), { invalid: false, touched: true, dirty: true, disabled: false });
  await section.getByRole('button', { name: 'Disable date picker' }).click();
  await section.getByRole('button', { name: 'Enable date picker' }).waitFor();
  await page.locator('review-date input:disabled').waitFor();
  await page.locator('review-date mat-datepicker-toggle button:disabled').waitFor();
  assert.equal(await input.isDisabled(), true);
  assert.equal(await toggle.isDisabled(), true);
  assert.deepEqual(await read(page, 'date-writes'), ['2026-12-15']);
  await section.getByRole('button', { name: 'Enable date picker' }).click();
  await section.getByRole('button', { name: 'Load Dec 19 from model' }).click();
  await page.waitForFunction(() => document.querySelector('review-date input').value === '12/19/2026');
  assert.equal(await input.inputValue(), '12/19/2026');
  assert.deepEqual(await read(page, 'date-writes'), ['2026-12-15']);
  await toggle.click();
  await page.getByRole('button', { name: 'December 17, 2026', exact: true }).click();
  assert.equal(await read(page, 'date-value'), '2026-12-17');
  assert.deepEqual(await read(page, 'date-writes'), ['2026-12-15', '2026-12-17']);
  assert.deepEqual(errors, []);
});
