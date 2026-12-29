const assert = require("node:assert/strict");
const path = require("node:path");
const {chromium, firefox} = require("playwright");

async function verify(engine) {
  const executablePath = process.env[engine.name().toUpperCase() + "_PATH"];
  const browser = await engine.launch({executablePath});
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.setContent("<style>body{margin:0}</style>");
    await page.addScriptTag({path: path.resolve(require.resolve("d3"), "../../dist/d3.min.js")});
    await page.addScriptTag({path: path.join(path.dirname(require.resolve("@observablehq/plot")), "plot.umd.min.js")});
    await page.addScriptTag({path: path.join(__dirname, "tip.js")});

    async function render(mode, count, width, height, margin, domain) {
      return page.evaluate(({mode, count, width, height, margin, domain}) => {
        const rows = Array.from({length: count}, (_, i) => ({
          x: i + 1, paid: [4, 7, 0, 1][i % 4], cpa: [60, null, 0, 85][i % 4]
        }));
        const title = d => "D" + d.x + " · " + d.paid + " paid · " + (d.cpa ?? "N/A");
        const marks = [
          Plot.lineY(rows, {x: "x", y: "cpa"}),
          Plot.dot(rows, {x: "x", y: "cpa", r: 5})
        ];
        if (mode === "top") {
          marks.push(Plot.tip(rows, Plot.pointerX({x: "x", frameAnchor: "top", title})));
        } else if (mode === "varying") {
          // Control with different vertical targets, one every two pixels.
          marks.push(Plot.tip(rows, Plot.pointerX({x: "x", y: d => d.cpa ?? 100, title})));
        } else {
          marks.push(dailyTip(rows, title));
        }
        const chart = Plot.plot({
          width, height, margin, marks,
          x: {domain: [1, count], ticks: 4}, y: domain ? {domain} : {}
        });
        document.body.replaceChildren(chart);
        return {
          domain: chart.scale("y").domain,
          dots: chart.querySelectorAll('[aria-label="dot"] circle').length,
          segments: chart.querySelector('[aria-label="line"] path').getAttribute("d").split("M").length - 1
        };
      }, {mode, count, width, height, margin, domain});
    }

    async function point(x, y) {
      await page.mouse.move(x, y);
      return page.evaluate(async () => {
        await new Promise(requestAnimationFrame);
        const svg = document.querySelector("svg");
        const tips = svg.querySelectorAll('[aria-label="tip"] > g');
        if (tips.length !== 1) throw Error("Expected one tip, got " + tips.length);
        return {
          day: svg.value.x,
          text: tips[0].querySelector("text").textContent.replace(/^\u200b/, ""),
          anchor: tips[0].getAttribute("transform")
        };
      });
    }

    const dense = [61, 196, 318, 38, [0, 100]];
    await render("varying", ...dense);
    assert.equal((await point(40, 280)).day, 3);
    await render("top", ...dense);
    assert.equal((await point(42, 279)).anchor, "translate(42,38)");

    let checked = 0;
    for (const settings of [dense, [31, 196, 318, 38, [0, 100]],
        [4, 190, 218, 38, [0, 100]], [61, 336, 420, 48, [0, 200]],
        [61, 196, 318, 38, null]]) {
      const [count, width, height, margin, domain] = settings;
      const chart = await render("fixed", ...settings);
      const max = domain ? domain[1] : 85;
      assert.deepEqual(chart.domain, [0, max]);
      const gaps = Math.floor((count + 2) / 4);
      assert.equal(chart.dots, count - gaps);
      assert.equal(chart.segments, gaps + 1);
      for (const y of [height - margin, height / 2, margin]) {
        for (let i = 0; i < count; ++i) {
          const x = margin + i * (width - 2 * margin) / (count - 1);
          const rate = [60, null, 0, 85][i % 4];
          const anchor = rate == null ? margin : height - margin - rate / max * (height - 2 * margin);
          const label = ["4 paid · 60", "7 paid · N/A", "0 paid · 0", "1 paid · 85"][i % 4];
          assert.deepEqual(await point(x, y), {
            day: i + 1, text: "D" + (i + 1) + " · " + label,
            anchor: "translate(" + x + "," + Math.round(anchor) + ")"
          }, JSON.stringify({x, y, settings}));
          checked++;
        }
      }
    }
    assert.deepEqual(errors, []);
    console.log(engine.name(), browser.version(), checked, "tip checks passed");
  } finally {
    await browser.close();
  }
}

(async () => {
  await Promise.all([verify(chromium), verify(firefox)]);
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
