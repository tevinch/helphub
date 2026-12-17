import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { parseDocument } from "yaml";

// Only run on the freshly generated ManagedReference directory.
const root = process.argv[2] ?? "api";
let count = 0;

function annotate(slot) {
  const attrs = slot?.get("attributes")?.items ?? [];
  const names = attrs.map(a => a.get("type")).filter(Boolean);
  if (!names.length) return;

  // Display type names only. Constructor arguments can contain private data.
  const labels = [...new Set(names)].map(name => {
    const ticks = name.match(/`+/g) ?? [];
    const fence = "`".repeat(1 + Math.max(0, ...ticks.map(t => t.length)));
    return fence + " " + name + " " + fence;
  });
  const note = "Attributes — " + labels.join(", ");
  const text = slot.get("description") ?? "";
  if (text === note || text.endsWith("\n\n" + note)) return;
  slot.set("description", text ? text + "\n\n" + note : note);
  count++;
}

async function visit(folder) {
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const file = join(folder, entry.name);
    if (entry.isDirectory()) {
      await visit(file);
      continue;
    }
    if (!entry.isFile() || !entry.name.endsWith(".yml")) continue;
    const source = await readFile(file, "utf8");
    if (!/^\uFEFF?### YamlMime:ManagedReference\r?\n/.test(source)) continue;
    const doc = parseDocument(source, { intAsBigInt: true });
    if (doc.errors.length) throw doc.errors[0];
    const before = count;
    for (const item of doc.get("items")?.items ?? []) {
      const syntax = item.get("syntax");
      for (const param of syntax?.get("parameters")?.items ?? []) annotate(param);
      annotate(syntax?.get("return"));
    }
    if (count !== before) await writeFile(file, doc.toString({ lineWidth: 0 }));
  }
}

await visit(root);
console.log("Descriptions updated", count);
