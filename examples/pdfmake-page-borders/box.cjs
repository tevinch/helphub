const fs = require("node:fs/promises");
const pdfmake = require("pdfmake");
const fonts = require("pdfmake/fonts/Roboto");

const ink = "#808080"; // Reserve this stroke color for the table.
const width = 0.5;
const near = (a, b) => Math.abs(a - b) < 0.001;

function definition(count, multiline = false) {
  const rows = Array.from({ length: count }, (_, i) => [
    "Item-" + (i + 1) + (multiline && i % 3 === 0 ? "\nSecond line" : ""),
    String(i + 100),
  ]);
  return {
    pageSize: "A4",
    content: [{
      table: {
        headerRows: 1,
        dontBreakRows: true,
        widths: ["*", 100],
        body: [["Product", "Units"], ...rows],
      },
      layout: {
        hLineWidth: (i, node) => [0, 1, node.table.body.length].includes(i) ? width : 0,
        vLineWidth: (i, node) => [0, node.table.widths.length].includes(i) ? width : 0,
        hLineColor: () => ink,
        vLineColor: () => ink,
      },
    }],
  };
}

// Read the finished table geometry. No changes to pdfmake's layout or page items.
function missingEdges(doc) {
  const pages = doc._pdfMakePages;
  const range = doc.bufferedPageRange();
  if (!Array.isArray(pages) || range.start !== 0 || pages.length !== range.count) {
    throw new Error("Expected the full set of buffered pdfmake pages.");
  }

  const parts = [];
  for (const [index, page] of pages.entries()) {
    const lines = page.items
      .filter(entry => entry.type === "vector")
      .map(entry => entry.item)
      .filter(line => line.type === "line" && line.lineColor === ink);
    if (!lines.length) continue;
    const sides = lines.filter(l => near(l.x1, l.x2));
    const xs = [...new Set(sides.map(l => l.x1))].sort((a, b) => a - b);
    if (xs.length !== 2 || lines.some(l => l.lineWidth !== width)) {
      throw new Error("Expected two outer sides and uniform strokes.");
    }
    const bottoms = xs.map(x => Math.max(...sides.filter(l => l.x1 === x).map(l => l.y2)));
    if (!near(bottoms[0], bottoms[1])) throw new Error("Uneven sides.");
    const y = bottoms[0] - width / 2;
    const closed = lines.some(l => near(l.y1, y) && near(l.y2, y));
    parts.push({ index, y, left: xs[0] - width / 2, right: xs[1] + width / 2, closed });
  }
  if (!parts.at(-1)?.closed) throw new Error("Expected the native final border.");
  return parts.filter(part => !part.closed);
}

async function render(definition, closeEdges = true) {
  if (require("pdfmake/package.json").version !== "0.3.16") {
    throw new Error("Review the private page format before upgrading pdfmake.");
  }
  const output = pdfmake.createPdf(definition, { bufferPages: true });
  if (closeEdges) {
    const doc = await output.getStream();
    for (const { index, left, right, y } of missingEdges(doc)) {
      doc.switchToPage(index);
      doc.save().lineWidth(width).strokeColor(ink)
        .moveTo(left, y).lineTo(right, y).stroke().restore();
    }
  }
  return output.getBuffer();
}

function configureExample() {
  pdfmake.addFonts(fonts);
  pdfmake.setUrlAccessPolicy(() => false);
  pdfmake.setLocalAccessPolicy(file => Object.values(fonts.Roboto).includes(file));
}

if (require.main === module) {
  configureExample();
  render(definition(60)).then(bytes => fs.writeFile("products.pdf", bytes, { flag: "wx" }));
}

module.exports = { configureExample, definition, render, missingEdges };
