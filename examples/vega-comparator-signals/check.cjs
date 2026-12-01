const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { readFile } = require('node:fs/promises');
const { createServer } = require('node:http');
const { join } = require('node:path');

const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const vegaURL = 'https://cdn.jsdelivr.net/npm/vega@6.4.0/build/vega.min.js';

async function officialBundle() {
  const response = await fetch('https://registry.npmjs.org/vega/-/vega-6.4.0.tgz', { redirect: 'error' });
  assert.ok(response.ok, 'official npm package is available');
  const bytes = Buffer.from(await response.arrayBuffer());
  assert.equal(
    createHash('sha512').update(bytes).digest('base64'),
    'rHXCq2LpEWCLMjXBEj7hocY9G0/i5TGYRayGGSj06VTF4+l2IG2Z7oeZKCjWbUh/7hTE/mVhbaOPB72wCElh6g==',
  );
  return execFileSync('tar', ['-xzO', 'package/build/vega.min.js'], {
    input: bytes,
    maxBuffer: 2_000_000,
    env: { ...process.env, LC_ALL: 'C' },
  });
}

async function serve() {
  const html = await readFile(join(__dirname, 'index.html'));
  const source = await readFile(join(__dirname, 'chart.js'), 'utf8');
  const firstRender = '  await view.runAsync();';
  assert.equal(source.split(firstRender).length, 2, 'expose data once, in the served test asset');
  const script = source.replace(firstRender, `  window.readChartRows = () =>
    view.data('rows').map(({ record, rank }) => [record, rank]);
${firstRender}`);
  const directArrayComparator = `{
  field: { signal: 'pluck(sortKeys, "field")' },
  order: { signal: 'pluck(sortKeys, "order")' },
}`;
  const comparatorCall = 'comparatorSlots(initialSort.length)';
  assert.equal(script.split(comparatorCall).length, 2, 'replace exactly one comparator expression');
  const baseline = script.replace(comparatorCall, directArrayComparator);

  const server = createServer((request, response) => {
    const path = new URL(request.url, 'http://127.0.0.1').pathname;
    if (path === '/' || path === '/baseline/') {
      response.setHeader('Content-Type', 'text/html; charset=utf-8');
      response.end(html);
    } else if (path === '/chart.js' || path === '/baseline/chart.js') {
      response.setHeader('Content-Type', 'text/javascript; charset=utf-8');
      response.end(path === '/chart.js' ? script : baseline);
    } else if (path === '/favicon.ico') {
      response.writeHead(204).end();
    } else {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  return server;
}

const records = { A: 21, B: 34, C: 16, D: 42, E: 25, F: 31, G: 12, H: 38 };

async function visualState(page) {
  return page.locator('#chart svg .bars path').evaluateAll(paths => paths.map(path => {
    const [id, rawValue] = path.getAttribute('aria-label').split(' ');
    const bounds = path.getBBox();
    return { id, value: Number(rawValue), y: bounds.y, width: bounds.width };
  }).sort((a, b) => a.y - b.y));
}

async function visit(page, url) {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  const response = await page.goto(url);
  assert.ok(response.ok());
  await page.locator('#chart svg .bars path').first().waitFor();
  assert.equal(await page.evaluate(() => window.vega.version), '6.4.0');
  return errors;
}

async function moveField(page, name, action) {
  const button = page.getByRole('button', { name, exact: true });
  if (action === 'click') {
    await button.click();
  } else {
    await button.focus();
    await button.press(action);
    assert.equal(await button.evaluate(element => document.activeElement === element), true);
  }
  await page.waitForFunction(name => document.querySelector('#sort-order').textContent.startsWith(name + ' '), name);
}

function assertOrder(state, expected) {
  assert.equal(state.map(row => row.id).join(''), expected, 'top-to-bottom SVG bar order');
  assert.deepEqual(Object.fromEntries(state.map(({ id, value }) => [id, value])), records);
  assert.equal(new Set(state.map(row => row.y)).size, 8, 'each bar has a distinct vertical position');
}

async function assertCollect(page, expected) {
  assert.deepEqual(
    await page.evaluate(() => window.readChartRows()),
    Array.from(expected, (id, index) => [id, index + 1]),
    'Collect data order and Window ranks',
  );
}

async function main() {
  const bundle = await officialBundle();
  const server = await serve();
  let browser;
  try {
    browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
    const origin = `http://127.0.0.1:${server.address().port}`;
    const context = await browser.newContext();
    const blocked = [];
    await context.route('**/*', route => {
      const url = route.request().url();
      if (url === vegaURL) {
        return route.fulfill({
          body: bundle,
          contentType: 'text/javascript',
          headers: { 'access-control-allow-origin': '*' },
        });
      }
      if (new URL(url).origin === origin) return route.continue();
      blocked.push(url);
      return route.abort();
    });
    const page = await context.newPage();
    const errors = await visit(page, origin);
    const before = await visualState(page);
    assertOrder(before, 'ABCEFGDH');
    await assertCollect(page, 'ABCEFGDH');
    const widths = Object.fromEntries(before.map(row => [row.id, row.width]));
    assert.equal(new Set(Object.values(widths)).size, 8);
    for (const [field, action, expected] of [
      ['Batch', 'click', 'ABCEFDHG'],
      ['Quarter', 'Enter', 'BACEFDHG'],
      ['Channel', 'Space', 'BACEFHGD'],
      ['Segment', 'click', 'EBACFHGD'],
      ['Priority', 'click', 'CEBAFHGD'],
      ['Region', 'click', 'ACEBFGDH'],
      ['Region', 'click', 'ACEBFGDH'],
      ['Batch', 'Enter', 'ACEBFDHG'],
    ]) {
      await moveField(page, field, action);
      const state = await visualState(page);
      assertOrder(state, expected);
      await assertCollect(page, expected);
      assert.deepEqual(Object.fromEntries(state.map(row => [row.id, row.width])), widths);
    }
    assert.deepEqual(errors, []);

    const baseline = await context.newPage();
    const baselineErrors = await visit(baseline, origin + '/baseline/');
    const untouched = 'HGECFADB';
    assertOrder(await visualState(baseline), untouched);
    await moveField(baseline, 'Quarter', 'click');
    assertOrder(await visualState(baseline), untouched);
    assert.deepEqual(baselineErrors, []);
    assert.deepEqual(blocked, []);
    console.log('Vega 6.4.0: actual SVG order verified through eight clicks/keyboard activations, with unchanged values and widths. The direct array reference control stayed unsorted.');
  } finally {
    await browser?.close();
    await new Promise(resolve => server.close(resolve));
  }
}
main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
