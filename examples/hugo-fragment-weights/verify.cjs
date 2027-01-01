const assert = require("node:assert/strict");
const {execFileSync} = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const {tmpdir} = require("node:os");
const {chromium} = require("playwright");

async function check() {
  const root = fs.mkdtempSync(path.join(tmpdir(), "hugo-weights-"));
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
  try {
    const config = fs.readFileSync("hugo.toml", "utf8");
    for (const reverse of [false, true]) {
      const out = path.join(root, reverse ? "sections" : "pages");
      const file = out + ".toml";
      fs.writeFileSync(file, reverse ? config.replace("= 10", "= 2").replace("headings = 2", "headings = 10") : config);
      execFileSync("hugo", ["--noBuildLock", "--config", file, "--destination", out], {stdio:"inherit"});
      const page = await browser.newPage();
      page.setDefaultTimeout(5000);
      await page.route("**/*", route => {
        const url = new URL(route.request().url());
        let name = path.join(out, url.pathname);
        if (url.origin !== "https://example.org" || !name.startsWith(out + path.sep)) return route.abort();
        if (url.pathname.endsWith("/")) name = path.join(name, "index.html");
        return fs.existsSync(name) ? route.fulfill({path:name}) : route.fulfill({status:404});
      });
      await page.goto("https://example.org/");
      await page.locator("li").nth(2).waitFor();
      const urls = await page.locator("li a").evaluateAll(links => links.map(a => a.getAttribute("href")));
      const groups = await page.evaluate(async () => {
        const {createSearch} = await import(document.querySelector("form").dataset.client);
        const client = createSearch();
        const first = await client.search("orchard", {groupByPage:true, limit:1});
        const second = await client.search("orchard", {groupByPage:true, limit:1, offset:1});
        return [first.total, first.results[0].url, second.results[0].url];
      });
      console.log(urls, groups, await page.locator("li").allTextContents());
      const top = reverse ? ["/heading/", "/title/"] : ["/title/", "/heading/"];
      assert.deepEqual(groups, [3, ...top]);
      assert.deepEqual(urls, top.map(p => p === "/title/" ? p : p + "#orchard").concat("/body/#planning"));
      await page.locator('a[href="/heading/#orchard"]').click();
      assert.equal(await page.locator(":target").textContent(), "Orchard");
      await page.close();
    }
  } finally {
    await browser.close();
    fs.rmSync(root, {recursive:true, force:true});
  }
}
check().catch(error => { console.error(error); process.exitCode = 1; });
