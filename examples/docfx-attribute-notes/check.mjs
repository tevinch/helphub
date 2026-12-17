import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { parse } from "yaml";

const read = path => readFileSync(path, "utf8");
const run = (...args) => execFileSync(args[0], args.slice(1), { stdio: "inherit" });
const model = "api/Example.Names.yml";
const source = read("src/Names.cs");
const html = "_site/api/Example.Names.html";

run("dotnet", "build", "src/Example.csproj");
run("docfx", "metadata", "docfx.json");
const raw = parse(read(model));
const syntax = raw.items.find(item => item.type === "Method").syntax;
assert.equal(syntax.parameters[0].attributes[0].type, "Example.FormatAttribute");
assert.equal(syntax.return.attributes.length, 2);
run("docfx", "build", "docfx.json");
assert.match(read(html), /The input text\./);
assert.doesNotMatch(read(html), /Example\.FormatAttribute/);

run("node", "annotate.mjs");
const once = read(model);
run("node", "annotate.mjs");
assert.equal(read(model), once);
assert.equal(read("src/Names.cs"), source);
const changed = parse(once);
const slots = changed.items.find(item => item.type === "Method").syntax;
for (const [after, before] of [[slots.parameters[0], syntax.parameters[0]], [slots.return, syntax.return]]) {
  assert.ok(after.description.startsWith(before.description + "\n\n"));
  after.description = before.description;
}
assert.deepEqual(changed, raw);

run("docfx", "build", "docfx.json");
const page = read(html);
assert.match(page, /Make a label from a name\./);
assert.match(page, /An optional prefix\./);
assert.equal(page.split("Example.FormatAttribute").length - 1, 2);
assert.equal(page.split("Example.DisplayAttribute").length - 1, 1);
assert.match(page, /The input text\.[\s\S]*?Example\.FormatAttribute[\s\S]*?An optional prefix\./);
assert.match(page, /The completed label\.[\s\S]*?Example\.FormatAttribute[\s\S]*?Example\.DisplayAttribute/);
console.log("Verified both descriptions in the generated HTML and preserved the other metadata.");
