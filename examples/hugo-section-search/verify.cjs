const assert = require("node:assert/strict");
const {execFileSync} = require("node:child_process");
const {mkdtempSync, rmSync, existsSync, statSync} = require("node:fs");
const {tmpdir} = require("node:os");
const path = require("node:path");
const {chromium} = require("playwright");

async function check() {
  const out = mkdtempSync(path.join(tmpdir(), "section-search-"));
  let browser;
  try {
    execFileSync("hugo", ["--noBuildLock", "--destination", out], {stdio:"inherit"});
    browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.setDefaultTimeout(4000);
    // Use the generated files directly, including Hugo's search module and index.
    await page.route("**/*", route => {
      const url = new URL(route.request().url());
      let file = path.join(out, url.pathname);
      if (url.origin !== "https://example.org" || !file.startsWith(out + path.sep)) {
        return route.abort();
      }
      if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, "index.html");
      return existsSync(file) ? route.fulfill({path:file}) : route.fulfill({status:404});
    });
    for (const lang of ["en","fr"]) {
      for (const section of ["docs","blog"]) {
        await page.goto("https://example.org/" + lang + "/" + section + "/");
        const check = await page.evaluate(async section => {
          const {matchingPages} = await import("/section.js");
          const {createSearch} = await import(document.querySelector("form").dataset.client);
          const client = createSearch();
          const raw = await client.search("plum", {groupByPage:true});
          const get = async opts => (await matchingPages(client, "plum", {
            section, batch:1, ...opts
          })).map(p => p.meta.label);
          return {
            total:raw.total,
            fragments:raw.results.some(p => p.hits.length > 1),
            all:await get({filters:{tags:["orchard"]}}),
            derived:await get({type:section}),
            explicit:await get({type:"memo"}),
            excluded:await get({filters:{tags:["pear"]}})
          };
        }, section);
        const start = "Plum " + section + " start " + lang;
        const notes = "Plum " + section + " notes " + lang;
        assert.equal(check.total, 6);
        assert.equal(check.fragments, true);
        assert.deepEqual(check.all.sort(), [notes,start]);
        assert.deepEqual(check.derived, [start]);
        assert.deepEqual(check.explicit, [notes]);
        assert.deepEqual(check.excluded, []);
        const search = async (q, n) => {
          await page.getByRole("searchbox").fill(q);
          await page.getByRole("searchbox").press("Enter");
          await page.getByText("Matches " + n, {exact:true}).waitFor();
        };
        const links = page.locator("ol a");
        await search("plum",2);
        assert.equal(await links.count(),1);
        await page.getByText("More").click();
        assert.deepEqual((await links.allTextContents()).sort(),[notes,start]);
        await search("zucchini",0);
        assert.equal(await links.count(),0);
        await search("plum",2);
        const target = await links.first().innerText();
        await links.first().click();
        await page.waitForURL("**/" + lang + "/" + section + "/*/");
        assert.equal(await page.locator("h1").innerText(),target);
        console.log(lang, section, "passed");
      }
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    rmSync(out, {recursive:true,force:true});
  }
}
check().catch(error => {console.error(error); process.exitCode = 1});
