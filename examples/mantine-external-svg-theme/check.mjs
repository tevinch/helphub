import assert from 'node:assert/strict';
import { writeFile, mkdir } from 'node:fs/promises';
import { inflateSync } from 'node:zlib';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

let base = process.env.BASE_URL;
const output = process.env.PROOF_DIR || fileURLToPath(new URL('test-results/', import.meta.url));
await mkdir(output, { recursive: true });
function pixel(png, x, y) {
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20), type = png[25];
  assert.equal(png[24], 8); assert.ok(type === 2 || type === 6);
  const bpp = type === 6 ? 4 : 3, stride = w * bpp, chunks = [];
  for (let at = 8; at < png.length;) {
    const size = png.readUInt32BE(at), name = png.toString('ascii', at + 4, at + 8);
    if (name === 'IDAT') chunks.push(png.subarray(at + 8, at + 8 + size));
    at += size + 12;
  }
  const data = inflateSync(Buffer.concat(chunks));
  const rows = Buffer.alloc(h * stride);
  const paeth = (a, b, c) => { const p = a + b - c, pa = Math.abs(p-a), pb=Math.abs(p-b), pc=Math.abs(p-c); return pa <= pb && pa <= pc ? a : pb <= pc ? b : c; };
  for (let row = 0; row < h; row++) {
    const filter = data[row * (stride + 1)];
    for (let col = 0; col < stride; col++) {
      const left = col >= bpp ? rows[row*stride+col-bpp] : 0;
      const up = row ? rows[(row-1)*stride+col] : 0;
      const before = row && col >= bpp ? rows[(row-1)*stride+col-bpp] : 0;
      const delta = [0, left, up, Math.floor((left+up)/2), paeth(left,up,before)][filter];
      assert.notEqual(delta, undefined);
      rows[row*stride+col] = data[row*(stride+1)+1+col]+delta;
    }
  }
  return [...rows.subarray(y*stride+x*bpp,y*stride+x*bpp+3)];
}
const server = base ? undefined : spawn(process.execPath, ['server.mjs'], {
  cwd: new URL('.', import.meta.url), env: { ...process.env, PORT: '0' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
if (server) {
  base = await new Promise((resolve, reject) => {
    let stdout = '', stderr = '';
    const timeout = setTimeout(() => finish(new Error('Example server readiness timed out')), 5000);
    const onError = error => finish(error);
    const onExit = (code, signal) => finish(new Error(`Example server exited before readiness (code ${code}, signal ${signal}): ${stderr}`));
    const onStderr = data => { stderr = (stderr + data).slice(-4096); };
    const onStdout = data => {
      stdout = (stdout + data).slice(-4096);
      const ready = stdout.match(/^Example: (http:\/\/127\.0\.0\.1:\d+)\r?\n/m);
      if (ready) finish(undefined, ready[1]);
    };
    function finish(error, url) {
      clearTimeout(timeout);
      server.off('error', onError);
      server.off('exit', onExit);
      server.stdout.off('data', onStdout);
      server.stderr.off('data', onStderr);
      if (error) { server.kill(); reject(error); } else resolve(url);
    }
    server.once('error', onError);
    server.once('exit', onExit);
    server.stdout.on('data', onStdout);
    server.stderr.on('data', onStderr);
  });
}
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined, headless: true });
} catch (error) {
  server?.kill();
  throw error;
}
const cases = [], errors = [];
const colors = { light: [232,244,255], dark: [20,33,61] };
async function imageState(page, theme, name) {
  await page.waitForFunction(t => getComputedStyle(document.documentElement).colorScheme === t, theme);
  const img = page.getByRole('img', { name: 'A small house beside a tree' });
  await img.evaluate(async e => { if (!e.complete) await new Promise((yes,no)=>{e.onload=yes;e.onerror=no;}); await e.decode(); });
  assert.equal(await img.getAttribute('src'), '/scene.svg');
  assert.equal(await page.locator('svg').count(), 0, 'illustration must remain external');
  const file = await img.screenshot({ animations: 'disabled' });
  await writeFile(`${output}/${name}.png`, file);
  const color = pixel(file, 8, 8);
  assert.deepEqual(color, colors[theme], `${name}: external SVG background follows app ${theme}`);
  cases.push({ name, theme, background: color });
}
try {
  for (const os of ['light','dark']) {
    const context = await browser.newContext({ colorScheme: os, viewport: {width:900,height:700} });
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
    await page.route('**/client.js', route => route.fulfill({ status:200, contentType:'text/javascript', body:'' }));
    await page.goto(base, { waitUntil:'networkidle' });
    await imageState(page, os, `initial-no-hydration-os-${os}`);
    await page.unroute('**/client.js');
    await page.reload({ waitUntil:'networkidle' });
    await page.getByLabel('Notes').fill('Keep the existing note');
    for (const mode of ['dark','light','dark','light','auto']) {
      await page.getByRole('button',{ name: new RegExp(`^${mode}$`,'i') }).click();
      await imageState(page, mode === 'auto' ? os : mode, `os-${os}-select-${mode}-${cases.length}`);
      assert.equal(await page.getByLabel('Notes').inputValue(), 'Keep the existing note');
    }
    const opposite = os === 'light' ? 'dark' : 'light';
    await page.emulateMedia({ colorScheme: opposite });
    await imageState(page, opposite, `auto-live-change-${os}-to-${opposite}`);
    await page.getByRole('button',{ name:/^dark$/i }).click();
    await page.reload({ waitUntil:'networkidle' });
    await imageState(page, 'dark', `saved-dark-reload-os-${os}`);
    await page.goto(`${base}/?force=light`, {waitUntil:'networkidle'});
    await imageState(page, 'light', `forced-light-beats-saved-dark-os-${os}`);
    await page.goto(`${base}/?force=dark`, {waitUntil:'networkidle'});
    await imageState(page, 'dark', `forced-dark-os-${os}`);
    await context.close();
  }
  assert.deepEqual(errors, [], 'browser must have no page or console errors');
  await writeFile(`${output}/result.json`, JSON.stringify({status:'pass', browser:'Chromium-family via Playwright; software-operated', browserVersion:browser.version(), executable:process.env.BROWSER_EXECUTABLE || 'Playwright Chromium', serverUrl:base, cases, errors},null,2));
  console.log(`PASS ${cases.length} rendered SVG states; no browser errors`);
} finally { await browser.close(); server?.kill(); }
