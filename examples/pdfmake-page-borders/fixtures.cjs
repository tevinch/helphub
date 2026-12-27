const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { configureExample, definition, render, missingEdges } = require("./box.cjs");

async function fixtures(directory) {
  configureExample();
  const Layout = require("pdfmake/js/LayoutBuilder").default;
  const original = Layout.prototype.tryLayoutDocument;
  let passes = 0;
  // Test process only. Count the actual layout loop, including retries.
  Layout.prototype.tryLayoutDocument = function (...args) {
    passes++;
    return original.apply(this, args);
  };
  try {
    for (const size of [1, 41, 42, 60, 120]) {
      for (const mode of ["control", "closed", "again"]) {
        const dd = definition(size, size === 120);
        if (size === 120) {
          dd.content.unshift({ text: "Cover", pageBreak: "after" });
          dd.content.push({ text: "Notes", pageBreak: "before" });
        }
        passes = 0;
        const bytes = await render(dd, mode !== "control");
        assert.equal(passes, 1);
        await fs.writeFile(path.join(directory, size + "-" + mode + ".pdf"), bytes, { flag: "wx" });
      }
    }
    assert.throws(() => missingEdges({ bufferedPageRange: () => ({ start: 1, count: 0 }) }),
      /buffered/);
  } finally {
    Layout.prototype.tryLayoutDocument = original;
  }
}

fixtures(process.argv[2]);
