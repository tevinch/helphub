import { mkdir, readFile, writeFile } from "node:fs/promises"
import { transform } from "@solidjs/compiler"
import { generateHydrationScript, renderToString } from "@solidjs/web"
import { build } from "esbuild"

await mkdir("dist", { recursive: true })
const source = await readFile("counter.jsx", "utf8")
const compile = generate => transform(source, {
  filename: "counter.jsx", generate, hydratable: true
}).code
await writeFile("dist/counter.mjs", compile("ssr"))
const { Counter } = await import("./dist/counter.mjs")

for (const name of ["host", "widget"]) {
  const widget = name === "widget"
  const options = { renderId: name + "-" }
  const html = renderToString(() => Counter(name), options)
  const content = widget
    ? `<section id="widget"><template shadowrootmode="open">${html}</template></section>`
    : `<section id="host">${html}</section>
       <iframe src="widget.html" title="Independent counter"></iframe>`

  await writeFile(widget ? "dist/widget.html" : "dist/index.html", `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name} counter</title>
${generateHydrationScript()}
<style>
body { font: 1rem system-ui; padding: .5rem }
iframe { border: 1px solid; display: block; margin-top: 1rem; max-width: 95% }
</style>
</head>
<body>
<p>Each click adds one to the ${name} count.</p>
${content}
<script type="module" src="${name}.js"></script>
</body>
</html>`)

  // Separate builds, including a separate copy of the client runtime in each.
  const entry = `
    import { hydrate } from "@solidjs/web"
    ${compile("dom")}
    const root = document.getElementById("${name}")${widget ? ".shadowRoot" : ""}
    hydrate(() => Counter("${name}"), root, ${JSON.stringify(options)})
  `
  await build({
    stdin: { contents: entry, resolveDir: process.cwd() },
    platform: "browser", bundle: true, minify: true, format: "esm",
    outfile: `dist/${name}.js`
  })
}
