import { readFileSync } from "node:fs"

export default function (config) {
  config.setIncludesDirectory(".one.nosync/_includes")
  const pkg = JSON.parse(readFileSync(new URL("./package.json", import.meta.url)))
  config.addGlobalData("site", pkg.site)
  config.addPassthroughCopy({ ".one.nosync/_public/": "/" })
  config.addPassthroughCopy("blog/**/*.svg", { mode: "html-relative" })
}
