// Use a disposable OpenRefine workspace. Leaves two small sample projects.
const assert = require("node:assert/strict");
const {chromium} = require("playwright");

const port = Number(process.env.NOTES_TEST_PORT);
assert(Number.isInteger(port) && port > 1024 && port <= 65535);
const origin = "http://127.0.0.1:" + port;
const api = origin + "/command/core/";
const launch = () => chromium.launch({executablePath: process.env.CHROMIUM_PATH});

async function create(page, name) {
  const version = await (await page.request.get(api + "get-version")).json();
  assert(version.module_names.includes("project-notes"));
  const token = await (await page.request.get(api + "get-csrf-token")).json();
  const response = await page.request.post(api + "create-project-from-upload", {
    params: {csrf_token: token.token},
    multipart: {
      "project-file": {
        name: "sample.csv", mimeType: "text/csv",
        buffer: Buffer.from("city,team\nOslo,red\nMiami,blue\nParis,red\n")
      },
      "project-name": name, format: "text/line-based/*sv",
      options: JSON.stringify({separator: ",", headerLines: 1})
    }
  });
  const url = new URL(response.url());
  assert.equal(url.pathname, "/project");
  return url.href;
}

async function suite() {
  let browser = await launch();
  try {
    let page = await browser.newPage();
    page.setDefaultTimeout(7000);
    page.on("pageerror",e=>console.log(e.message));
    const url = await create(page, "Sample notes");
    const other = await create(page, "Another project");
    const project = new URL(url).searchParams.get("project");
    const metadata = async () => (await page.request.get(api + "get-project-metadata", {
      params:{project}
    })).json();
    const set = async (name, value) => {
      const token = await (await page.request.get(api + "get-csrf-token")).json();
      const response = await page.request.post(api + "set-project-metadata", {
        params:{csrf_token:token.token}, form:{project, name, value}
      });
      assert.equal((await response.json()).code, "ok");
    };
    const existing = {revision:7, reference:{labels:["red","blue"], approved:false}};
    await set("description", "Short summary");
    await set("customMetadata", JSON.stringify(existing));
    const visit = async target => {
      await page.goto(target);
      await page.locator("table.data-table tbody tr").first().waitFor();
    };
    const open = async () => {
      await page.locator("#project-notes-button").click();
      const text = page.locator("#project-notes-content");
      await text.waitFor();
      return text;
    };
    const click = name => page.getByRole("button", {name, exact:true}).click();
    const save = async () => {
      await click("Save notes");
      await page.locator("#project-notes-content").waitFor({state:"hidden", timeout:5000});
    };
    const shape = async n => {
      await page.waitForFunction(n => document.querySelectorAll(
        "table.data-table tbody tr").length === n, n);
    };
    await visit(url);
    const original = "First pass & review <b>plain text</b>";
    await (await open()).fill(original);
    await save();
    await page.locator(".data-table-flag-off").first().click();
    await page.locator(".data-table-flag-on").waitFor();

    for (const [column, label, n] of [["team", "red", 2], ["city", "Oslo", 1]]) {
      await page.evaluate(columnName => {
        ui.browsingEngine.addFacet("list", {
          name: columnName, columnName, expression: "value"
        }, {scroll:false});
      }, column);
      const choice = page.locator(".facet-choice-label").filter({hasText:label}).first();
      await choice.waitFor();
      // 3.10.1 binds click handlers on a 100 ms timer after rendering the labels.
      await page.waitForTimeout(200);
      await choice.click();
      await shape(n);
    }
    const text = await open();
    assert.equal(await text.inputValue(), original);
    const note = original + "\n" + "Long note line\n".repeat(600) + "\nFlagged after review — Oslo";
    await text.fill(note);
    await click("Append current permalink");
    const value = await text.inputValue();
    assert(value.startsWith(note + "\n"));
    const link = new URL(value.trim().split("\n").at(-1));
    assert.equal(link.origin, origin);
    assert.equal(link.searchParams.get("project"), new URL(url).searchParams.get("project"));
    assert.equal(JSON.parse(link.searchParams.get("ui")).facets.length, 2);
    await save();
    const saved = await metadata();
    assert.equal(saved.description, "Short summary");
    assert.deepEqual(saved.customMetadata, {...existing, projectNotes:value});
    await (await open()).fill("discard this edit");
    await click("Cancel");
    await visit(other);
    assert.equal(await (await open()).inputValue(), "");
    await browser.close();
    browser = await launch();
    page = await browser.newPage();
    const list = page.waitForResponse(r => r.url().includes("/get-all-project-metadata"));
    await page.goto(origin + "/#open-project");
    assert.equal((await (await list).json()).projects[project].customMetadata.projectNotes, value);
    const row = page.locator("#tableBody tr").filter({hasText:"Sample notes"}).first();
    await row.waitFor({timeout:6000});
    assert.match(await row.innerText(), /Short summary/);
    assert.doesNotMatch(await row.textContent(), /Long note line|Flagged after/);
    await visit(url);
    await shape(3);
    assert.equal(await (await open()).inputValue(), value);
    await visit(link.href);
    await shape(1);
    assert.match(await page.locator("table.data-table tbody").innerText(), /Oslo/);
    assert.equal(await page.locator(".data-table-flag-on").count(), 1);

    const old = await open();
    const first = page;
    page = await browser.newPage();
    await visit(url);
    await (await open()).fill(value + "Updated in another tab");
    await save();
    page = first;
    await old.fill("conflicting change");
    await click("Save notes");
    await page.getByText(/Metadata changed elsewhere/).waitFor();
    await click("Cancel");
    assert.equal(await (await open()).inputValue(), value + "Updated in another tab");
    const later = {...existing, revision:8, projectNotes:value + "Updated in another tab"};
    await set("customMetadata", JSON.stringify(later));
    await click("Save notes");
    await page.getByText(/Metadata changed elsewhere/).waitFor();
    assert.deepEqual((await metadata()).customMetadata, later);
    await click("Cancel");
    await (await open()).fill("");
    await save();
    assert.deepEqual((await metadata()).customMetadata, {...later, projectNotes:""});
    assert.equal((await metadata()).description, "Short summary");
    console.log("Passed: list, description, nested metadata, cancel, restart, facets, flag, isolation, conflicts and clearing");
  } finally { await browser.close(); }
}
suite().catch(error => {console.error(error); process.exitCode = 1;});
