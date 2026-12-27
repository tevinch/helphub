import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const source = fileURLToPath(new URL("./site/", import.meta.url))
const tools = ".one.nosync"
const cli = join(source, tools, "node_modules/@11ty/eleventy/cmd.cjs")
const work = mkdtempSync(join(tmpdir(), "site with spaces-"))
const output = join(work, "_site")
const read = path => readFileSync(join(work, path))

function build() {
  execFileSync(process.execPath, [cli, "--input=.", "--config=.one.nosync/config.mjs", "--output=_site"],
    { cwd: work, stdio: "inherit" })
  const files = readdirSync(output, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile()).map(entry => entry.name).sort()
  assert.deepEqual(files, ["arrow.svg", "index.html", "main.css"])
  const html = read("_site/weather/wind/index.html").toString()
  assert.match(html, /<title>Wind [|] Field guide<\/title>/)
  assert.match(html, /<img src="arrow.svg"/)
  assert.match(html, /href="\/main.css"/)
  assert.deepEqual(read("_site/main.css"), read(".one.nosync/_public/main.css"))
  assert.deepEqual(read("_site/weather/wind/arrow.svg"), read("blog/post/arrow.svg"))
}

try {
  for (const path of ["blog", ...["config.mjs", "package.json", "_public", "_includes"]
    .map(name => join(tools, name))]) {
    cpSync(join(source, path), join(work, path), { recursive: true })
  }
  const article = read("blog/post/index.md")
  build()
  const image = "blog/post/arrow.svg"
  const edited = read(image).toString().replace("<path ", '<path fill="navy" ')
  assert.match(edited, /fill="navy"/)
  writeFileSync(join(work, image), edited)
  build()
  assert.deepEqual(read("blog/post/index.md"), article)
  console.log("Two builds passed. The linked asset changed and unused.svg stayed out.")
} finally {
  rmSync(work, { recursive: true, force: true })
}
