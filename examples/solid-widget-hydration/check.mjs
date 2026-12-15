import assert from "node:assert/strict"
import { resolve } from "node:path"
import { chromium } from "playwright"

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  for (const first of ["host", "widget"]) {
    const second = first === "host" ? "widget" : "host"
    const page = await browser.newPage({ hasTouch: true })
    page.setDefaultTimeout(5000)
    const errors = []
    page.on("pageerror", e => errors.push(String(e)))
    const gates = { host: Promise.withResolvers(), widget: Promise.withResolvers() }
    await page.route("**/*", async route => {
      const file = new URL(route.request().url()).pathname.slice(1)
      if (!["index.html", "widget.html", "host.js", "widget.js"].includes(file))
        return route.abort()
      if (file.endsWith(".js")) await gates[file.slice(0, -3)].promise
      await route.fulfill({ path: resolve("dist", file) })
    })
    await page.goto("http://localhost/index.html", { waitUntil: "commit" })
    const buttons = {
      host: page.locator("#host button"),
      widget: page.frameLocator("iframe").locator("#widget button")
    }
    const original = {}
    const count = async (name, n) => {
      const expected = name + " " + n
      await buttons[name].getByText(String(n), { exact: true }).waitFor()
      assert.equal(await buttons[name].innerText(), expected)
      assert.equal(await buttons[name].evaluate((node, old) => node === old, original[name]), true)
    }

    for (const name of [first, second]) {
      original[name] = await buttons[name].elementHandle()
      await buttons[name].tap()
      await count(name, 0)
    }
    gates[first].resolve()
    await count(first, 1)
    await buttons[first].click()
    await count(first, 2)
    await count(second, 0)
    gates[second].resolve()
    await count(second, 1)
    await buttons[second].click()
    await count(second, 2)
    await count(first, 2)
    assert.deepEqual(errors, [])
    console.log(browser.version(), first, "first, both server buttons retained, counts 2 and 2")
    await page.close()
  }
} finally {
  await browser.close()
}
