import assert from "node:assert/strict"
import { chromium, firefox } from "playwright"
import { resolve } from "node:path"

for (const engine of [chromium, firefox]) {
  const browser = await engine.launch(engine === chromium ? { executablePath: process.env.CHROMIUM_PATH } : {})
  try {
    const page = await browser.newPage()
    page.setDefaultTimeout(9000)
    const errors = []
    page.on("pageerror", e => errors.push(String(e)))
    let navigations = 0
    await page.route("**/*", route => {
      if (route.request().isNavigationRequest()) navigations++
      const path = new URL(route.request().url()).pathname
      return path === "/demo/" || path === "/demo/app.js"
        ? route.fulfill({ path: resolve(path.endsWith("/") ? "index.html" : "app.js") })
        : route.abort()
    })
    await page.goto("http://localhost/demo/")
    await page.evaluate(() => {
      window.observed = []
      document.addEventListener("submit", e => window.observed.push([e.submitter?.value, e.defaultPrevented]))
    })
    const click = name => page.getByRole("button", { name, exact: true }).click()
    const input = page.getByRole("textbox")
    const expected = []
    let saves = 0
    for (const mode of ["route", "fetcher", "dialog"]) {
      const open = () => click("Open " + mode)
      await open()
      await input.fill("")
      await click("Cancel")
      await page.waitForFunction(() => document.querySelector("output").value === "cancel")
      expected.push(["cancel", false])
      await open()
      await input.fill("")
      await click("Save")
      assert.equal(await input.evaluate(el => el.validity.valueMissing), true)
      assert.equal(await page.locator("dialog").evaluate(el => el.open), true)
      for (const name of ["Anne", "Sam"]) {
        await input.fill(name)
        if (name === "Anne") await click("Save")
        else await input.press("Enter")
        await page.locator("dialog [role=status]").getByText(
          [++saves, "POST", "/demo/", name, "save"].join(" · "), { exact: true }
        ).waitFor()
        expected.push(["save", true])
      }
      const button = mode === "dialog" ? "Back" : "Cancel"
      await click(button)
      await page.waitForFunction(expected => document.querySelector("output").value === expected, button.toLowerCase())
      expected.push([button.toLowerCase(), false])
      assert.equal(await page.locator("dialog").evaluate(el => el.open), false)
      assert.deepEqual(await page.evaluate(() => window.observed), expected)
      assert.equal(navigations, 1)
      assert.deepEqual(errors, [])
      console.log(engine.name(), browser.version(), mode, saves, "verified saves")
    }
  } finally {
    await browser.close()
  }
}
