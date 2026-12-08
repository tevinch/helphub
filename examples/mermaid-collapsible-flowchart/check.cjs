const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { readFile } = require('node:fs/promises');
const { createServer } = require('node:http');
const { join } = require('node:path');

const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const mermaidURL = 'https://cdn.jsdelivr.net/npm/mermaid@12.4.0/dist/mermaid.min.js';

async function officialBundle() {
  const response = await fetch('https://registry.npmjs.org/mermaid/-/mermaid-12.4.0.tgz', { redirect: 'error' });
  assert.ok(response.ok);
  const bytes = Buffer.from(await response.arrayBuffer());
  assert.equal(
    createHash('sha512').update(bytes).digest('base64'),
    'j2gvsGUFeS/53WdYLl9H5G2YtMZX9G/PlCvV3E5Pf4j5XSnK19DwazU6wki7OTcKeYKed7+qujRDLhy8NV2zBg==',
  );
  return execFileSync('tar', ['-xzO', 'package/dist/mermaid.min.js'], {
    input: bytes,
    maxBuffer: 7_000_000,
    env: { ...process.env, LC_ALL: 'C' },
  });
}

async function serve() {
  const [html, script] = await Promise.all(['index.html', 'flowchart.js'].map(name => readFile(join(__dirname, name))));
  const server = createServer(({ url }, response) => {
    if (url === '/') {
      response.setHeader('Content-Type', 'text/html; charset=utf-8');
      response.end(html);
    } else if (url === '/flowchart.js') {
      response.setHeader('Content-Type', 'text/javascript; charset=utf-8');
      response.end(script);
    } else if (url === '/favicon.ico') {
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

const siteNames = ['North', 'South', 'West'];

async function observe(page) {
  return page.locator('#map svg').evaluate(svg => {
    const nodes = [...svg.querySelectorAll('g.node')].map(node => ({
      label: node.textContent.trim(),
      bounds: node.getBoundingClientRect(),
    }));
    const labels = nodes.map(node => node.label);
    function nearestNode(point) {
      const distances = nodes.map(({ label, bounds }) => {
        const dx = Math.max(bounds.left - point.x, 0, point.x - bounds.right);
        const dy = Math.max(bounds.top - point.y, 0, point.y - bounds.bottom);
        return { label, distance: Math.hypot(dx, dy) };
      });
      const nearest = distances.sort((a, b) => a.distance - b.distance)[0];
      return nearest.distance < 35 ? nearest.label : null;
    }
    const edges = {};
    for (const name of ['feedNorth', 'crossSites', 'westReturn', 'northInternal']) {
      const path = svg.querySelector(`path[id="${name}"], path[data-id="${name}"]`);
      if (!path) continue;
      const length = path.getTotalLength();
      edges[name] = [0, length].map(offset =>
        nearestNode(path.getPointAtLength(offset).matrixTransform(path.getScreenCTM())),
      );
    }
    return { labels, edges };
  });
}

async function assertDiagram(page, expanded) {
  const sizing = await page.locator('#map svg').evaluate(svg => ({
    width: svg.getBoundingClientRect().width, height: svg.getBoundingClientRect().height,
    viewWidth: svg.viewBox.baseVal.width, viewHeight: svg.viewBox.baseVal.height,
  }));
  assert.ok(Math.abs(sizing.width - sizing.viewWidth) < 1, 'SVG uses natural width');
  assert.ok(Math.abs(sizing.height - sizing.viewHeight) < 1, 'SVG uses natural height');
  const { labels, edges } = await observe(page);
  const expected = ['Distribution hub'];
  for (const name of siteNames) {
    if (expanded.includes(name)) {
      for (let index = 1; index <= 24; index++) expected.push(`${name} ${String(index).padStart(2, '0')}`);
    } else {
      expected.push(`${name} site`);
    }
    assert.equal(
      await page.getByRole('button', { name: `${name} site` }).getAttribute('aria-expanded'),
      String(expanded.includes(name)),
    );
  }
  assert.deepEqual(labels.sort(), expected.sort(), 'visible scoped nodes and all collapsed proxies');
  const endpoint = (name, number) => expanded.includes(name) ? `${name} 0${number}` : `${name} site`;
  assert.deepEqual(edges.feedNorth, ['Distribution hub', endpoint('North', 1)], 'incoming edge reaches the correct North endpoint');
  assert.deepEqual(edges.crossSites, [endpoint('North', 7), endpoint('South', 1)], 'crossing edge uses current boundaries');
  assert.deepEqual(edges.westReturn, [endpoint('West', 9), 'Distribution hub'], 'outbound edge reaches the hub');
  if (expanded.includes('North')) {
    assert.deepEqual(edges.northInternal, ['North 01', 'North 02']);
  } else {
    assert.equal(edges.northInternal, undefined, 'internal edge is hidden instead of becoming a self-loop');
  }
}

async function activate(page, name, action, expanded) {
  const button = page.getByRole('button', { name: `${name} site` });
  if (action === 'click') {
    await button.click();
  } else {
    await button.focus();
    await button.press(action);
    assert.equal(await button.evaluate(element => element === document.activeElement), true);
  }
  await page.waitForFunction(expected => {
    const buttons = [...document.querySelectorAll('#controls button')];
    return buttons.map(button => button.getAttribute('aria-expanded'))
      .every((state, index) => state === String(expected[index]));
  }, siteNames.map(site => expanded.includes(site)));
  await assertDiagram(page, expanded);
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
      if (url === mermaidURL) {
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
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
      if (message.type() === 'error') errors.push(message.text());
    });
    await page.addInitScript(() => {
      window.observedSources = [];
      let library;
      Object.defineProperty(window, 'mermaid', {
        get: () => library,
        set: value => {
          library = value;
          const render = library.render;
          library.render = (id, source) => {
            window.observedSources.push(source);
            return render.call(library, id, source);
          };
        },
      });
    });
    const response = await page.goto(origin);
    assert.ok(response.ok());
    await page.locator('#map svg').waitFor();
    await assertDiagram(page, []);
    const sizing = await page.locator('#map svg').evaluate(svg => ({
      width: svg.getBoundingClientRect().width, height: svg.getBoundingClientRect().height,
      viewWidth: svg.viewBox.baseVal.width, viewHeight: svg.viewBox.baseVal.height,
    }));
    console.log('Collapsed sizing:', sizing);
    assert.ok(Math.abs(sizing.width - sizing.viewWidth) < 1, 'collapsed SVG uses natural width');
    assert.ok(Math.abs(sizing.height - sizing.viewHeight) < 1, 'collapsed SVG uses natural height');

    await activate(page, 'North', 'click', ['North']);
    await activate(page, 'South', 'Enter', ['North', 'South']);
    await activate(page, 'North', 'Space', ['South']);
    await activate(page, 'South', 'click', []);
    await activate(page, 'West', 'Enter', ['West']);
    await activate(page, 'West', 'Space', []);

    await page.evaluate(() => {
      const [north, south, west] = document.querySelectorAll('#controls button');
      north.click();
      south.click();
      north.click();
      west.click();
      west.click();
    });
    await page.waitForFunction(() => document.querySelector('#controls button:nth-child(2)').getAttribute('aria-expanded') === 'true');
    await assertDiagram(page, ['South']);

    const sources = await page.evaluate(() => window.observedSources);
    assert.ok(sources.length >= 8);
    const definitions = sources.map(source => source.split('\n').filter(line => !line.includes('@{ view: collapsed }')).join('\n'));
    assert.ok(definitions.every(source => source === definitions[0]), 'site membership and original edges survive every render');
    assert.equal((definitions[0].match(/^\s*(north|south|west)_\d+\[/gm) || []).length, 72);
    assert.ok(sources.every(source => Buffer.byteLength(source, 'utf8') < 50_000));
    assert.equal(await page.evaluate(() => window.mermaid.mermaidAPI.getConfig().securityLevel), 'strict');
    assert.deepEqual(errors, []);
    assert.deepEqual(blocked, []);
    console.log('Mermaid 12.4.0: 72 original nodes, actual SVG edges and positions, keyboard focus, and repeated and queued site changes verified.');
  } finally {
    await browser?.close();
    await new Promise(resolve => server.close(resolve));
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
