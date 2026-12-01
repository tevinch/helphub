import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch(
  process.env.BROWSER_CHANNEL ? { channel: process.env.BROWSER_CHANNEL } : {},
);

try {
  const page = await browser.newPage();
  const pageErrors = [];
  const remoteRequests = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('request', (request) => {
    if (request.method() === 'POST' && new URL(request.url()).pathname.includes('/_app/remote/')) {
      remoteRequests.push(request.url());
    }
  });

  await page.goto(process.env.APP_URL ?? 'http://127.0.0.1:4173/');
  const title = page.getByLabel('Title', { exact: true });
  const summary = page.getByLabel('Summary', { exact: true });
  const save = page.getByRole('button', { name: 'Save draft' });
  const result = page.getByRole('status');

  async function assertInvalid(field, message) {
    await page.getByText(message, { exact: true }).waitFor();
    await page.waitForFunction(() => !document.querySelector('button[type="submit"]').disabled);
    assert.equal(await field.getAttribute('aria-invalid'), 'true');
    assert.equal(await field.evaluate((input) => input === document.activeElement), true, message);
    const description = await field.evaluate((input) => (
      document.getElementById(input.getAttribute('aria-describedby'))?.textContent
    ));
    assert.equal(description, message);
  }

  await title.fill('x');
  await summary.fill('y');
  await save.click();
  await assertInvalid(title, 'Use at least 3 characters for the title.');
  assert.equal(await title.inputValue(), 'x');
  assert.equal(await summary.inputValue(), 'y');
  assert.equal(remoteRequests.length, 0);

  await title.fill('Weekend notes');
  await title.press('Enter');
  await assertInvalid(summary, 'Use at least 5 characters for the summary.');
  assert.equal(await title.getAttribute('aria-invalid'), null);
  assert.equal(await title.inputValue(), 'Weekend notes');
  assert.equal(await summary.inputValue(), 'y');
  assert.equal(remoteRequests.length, 0);

  await save.focus();
  assert.equal(await save.evaluate((button) => button === document.activeElement), true);
  await save.click();
  await assertInvalid(summary, 'Use at least 5 characters for the summary.');
  assert.equal(remoteRequests.length, 0);
  assert.equal(await result.count(), 0);

  await summary.fill('Draft ready for review');
  await save.click();
  await result.waitFor();
  assert.equal(await result.textContent(), 'Received “Weekend notes” (22 summary characters).');
  assert.equal(await title.inputValue(), '');
  assert.equal(await summary.inputValue(), '');
  assert.equal(await title.getAttribute('aria-invalid'), null);
  assert.equal(await summary.getAttribute('aria-invalid'), null);
  assert.equal(await title.getAttribute('aria-describedby'), null);
  assert.equal(await summary.getAttribute('aria-describedby'), null);
  assert.equal(remoteRequests.length, 1);
  assert.equal(new URL(page.url()).pathname, '/');

  await save.click();
  await assertInvalid(title, 'Use at least 3 characters for the title.');
  assert.equal(remoteRequests.length, 1);
  assert.deepEqual(pageErrors, []);
  console.log('Verified invalid click, invalid Enter, repeat invalid click, successful submit and reset, and invalid retry.');
} finally {
  await browser.close();
}
