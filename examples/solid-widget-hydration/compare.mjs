// Optional control. Put the same two bundles in one document with one bootstrap.
import { readFile } from "node:fs/promises"
import { resolve } from "node:path"
import { chromium } from "playwright"

const host = await readFile("dist/index.html", "utf8")
const widget = await readFile("dist/widget.html", "utf8")
const body = host.replace(/<iframe.*<\/iframe>/, widget.match(/<section id="widget".+<\/section>/)[0])
                 .replace('<script type="module" src="host.js"></script>', "")
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  for (const order of [["host", "widget"], ["widget", "host"]]) {
    const page = await browser.newPage()
    page.setDefaultTimeout(5000)
    await page.route("**/*", route => {
      const name = new URL(route.request().url()).pathname.slice(1)
      if (!name) return route.fulfill({ contentType: "text/html", body })
      if (["host.js", "widget.js"].includes(name)) return route.fulfill({ path: resolve("dist", name) })
      return route.abort()
    })
    await page.goto("http://localhost/")
    const buttons = {}, originals = {}
    for (const name of order) {
      buttons[name] = page.locator("#" + name + " button")
      originals[name] = await buttons[name].elementHandle()
      await buttons[name].click()
    }
    console.log("Same document, loading", order)
    for (const name of order) {
      await page.evaluate(name => import("/" + name + ".js"), name)
      if (name === order[0]) await buttons[name].getByText("1").waitFor()
      await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))))
      console.log(await buttons[name].evaluate((button, old) => ({
        sameNode: button === old, label: button.innerText
      }), originals[name]))
    }
    await page.close()
  }
} finally {
  await browser.close()
}
