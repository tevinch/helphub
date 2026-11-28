import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const server = await createServer({ server: { host: '127.0.0.1', port: 0 } })
try {
  await server.listen()
  const address = server.httpServer.address()
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_EXECUTABLE || undefined
  })
  try {
    const page = await browser.newPage()
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(`http://127.0.0.1:${address.port}/`)

    const search = page.getByRole('searchbox', { name: 'Search signers' })
    const submit = page.getByRole('button', { name: 'Submit' })
    const clear = page.getByRole('button', { name: 'Clear selection' })
    const group = page.getByRole('group', { name: 'Select signers' })
    const card = page.getByTestId('signer-card')
    const formError = page.getByText('Pick at least one signer.', { exact: true })
    const result = page.getByRole('status')
    const ring = locator => locator.evaluate(element => getComputedStyle(element).boxShadow)
    const normalSearchRing = await ring(search)
    const normalCardRing = await ring(card)

    async function verifyEmptySubmit() {
      await submit.click()
      await formError.waitFor()
      const errorId = await formError.getAttribute('id')
      assert.ok(errorId)
      assert.equal(await group.getAttribute('aria-invalid'), 'true')
      assert.ok((await group.getAttribute('aria-describedby')).split(' ').includes(errorId))
      assert.equal(await result.count(), 0)
      assert.notEqual(await ring(card), normalCardRing)

      const invalid = await search.getAttribute('aria-invalid')
      const describedBy = await search.getAttribute('aria-describedby')
      assert.deepEqual(
        [invalid, describedBy, await ring(search)],
        [null, null, normalSearchRing],
        'Search must retain its normal visual and accessible state on a signer error.'
      )
    }

    await verifyEmptySubmit()
    await search.fill('Ada')
    await page.getByRole('checkbox', { name: 'Ada Lovelace' }).check()
    await formError.waitFor({ state: 'hidden' })
    assert.equal(await ring(card), normalCardRing)
    await submit.click()
    await result.getByText('Submitted signer IDs: ada', { exact: true }).waitFor()

    await search.fill('Grace')
    assert.equal(await page.getByRole('checkbox', { name: 'Ada Lovelace' }).count(), 0)
    await page.getByRole('checkbox', { name: 'Grace Hopper' }).check()
    await submit.click()
    await result.getByText('Submitted signer IDs: ada, grace', { exact: true }).waitFor()
    await search.fill('')
    assert.equal(await page.getByRole('checkbox', { name: 'Ada Lovelace' }).isChecked(), true)
    assert.equal(await page.getByRole('checkbox', { name: 'Grace Hopper' }).isChecked(), true)

    await clear.click()
    await verifyEmptySubmit()
    await search.fill('Katherine')
    await page.getByRole('checkbox', { name: 'Katherine Johnson' }).check()
    await submit.click()
    await result.getByText('Submitted signer IDs: katherine', { exact: true }).waitFor()
    assert.equal(await group.getAttribute('aria-invalid'), 'false')
    assert.deepEqual(errors, [])
    console.log(`Passed in Chromium ${browser.version()}: field errors, neutral search, hidden selections, and two submit cycles.`)
  } finally {
    await browser.close()
  }
} finally {
  await server.close()
}
