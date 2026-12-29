const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium } = require("playwright");

async function suite() {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
  try {
    const page = await browser.newPage({reducedMotion: "reduce"});
    const files = {
      "/motion.mjs": path.join(__dirname, "motion.mjs"),
      "/cy.js": path.join(path.dirname(require.resolve("cytoscape")), "cytoscape.min.js")
    };
    await page.route("http://example.test/**", route => {
      const source = files[new URL(route.request().url()).pathname];
      if (source) return route.fulfill({path: source, contentType: "text/javascript"});
      return route.fulfill({contentType: "text/html", body: `
        <div id="graph" style="width:480px;height:280px"></div>
        <script src="/cy.js"></script>`});
    });
    await page.goto("http://example.test/");
    await page.evaluate(async () => {
      const {graphMotion} = await import("/motion.mjs");
      window.media = matchMedia("(prefers-reduced-motion: reduce)");
      window.motion = graphMotion(media);
      window.cy = cytoscape({
        container: document.querySelector("#graph"),
        layout: {name:"preset", fit:false},
        elements: ["a", "b"].map(id => ({data:{id}}))
      });
      await new Promise(resolve => cy.ready(resolve));
      if (graphMotion().layout({animate:true}).animate !== true) throw Error("No preference");
    });
    for (const reduced of [true, false, true]) {
      await page.emulateMedia({reducedMotion: reduced ? "reduce" : "no-preference"});
      await page.waitForFunction(flag => media.matches === flag, reduced);
      const result = await page.evaluate(async () => {
        const node = cy.$id("a");
        const intermediate = {layout: false, node: false, viewport: false};
        const calls = [];
        const positions = [];
        const wait = promise => Promise.race([
          promise, new Promise((_, reject) => setTimeout(() => reject(Error("No completion")), 5000))
        ]);
        cy.viewport({pan:{x:0,y:0}, zoom:1});
        cy.nodes().positions(() => ({x:0,y:0}));
        let phase = "layout";
        const track = () => {
          const x = node.position("x");
          if (phase === "layout" && x > 0 && x < 100) intermediate.layout = true;
          if (phase === "node" && ![100,230,260].includes(x)) intermediate.node = true;
        };
        node.on("position", track);
        const options = Object.freeze({
          name: "grid", rows:1, cols:2, fit:false, avoidOverlap:false,
          boundingBox: {x1:0, y1:0, w:400, h:200},
          animate:true, animationDuration:350,
          ready: () => calls.push("ready"), stop: () => calls.push("stop")
        });
        const layout = cy.layout(motion.layout(options));
        // Grid can stop before run() returns.
        const finished = layout.promiseOn("layoutstop");
        layout.run();
        await wait(finished);
        const grid = cy.nodes().map(n => ({...n.position()}));
        phase = "node";
        await wait(new Promise(resolve => {
          motion.animate(node, {position:{x:230,y:150},duration:800},
            {duration:350, complete:() => {calls.push("first"); positions.push({...node.position()});}});
          motion.animate(node, {position:{x:260,y:185}, duration:100,
            complete:() => {calls.push("second"); positions.push({...node.position()}); resolve();}});
        }));
        node.off("position", track);
        const zoom = () => {
          if (cy.zoom() > 1 && cy.zoom() < 2) intermediate.viewport = true;
        };
        cy.on("zoom", zoom);
        await wait(new Promise(resolve => {
          motion.animate(cy, {zoom:2, pan:{x:15,y:20}}, {
            duration:350, complete:() => {calls.push("viewport"); resolve();}
          });
        }));
        cy.off("zoom", zoom);
        return {grid, calls, positions, intermediate, pos:node.position(), zoom:cy.zoom(), pan:cy.pan(),
          disabled:motion.layout({name:"grid", animate:false}).animate};
      });
      assert.deepEqual(result.grid, [{x:100,y:100},{x:300,y:100}]);
      assert.deepEqual(result.calls, ["ready","stop","first","second","viewport"]);
      assert.deepEqual(result.positions, [{x:230,y:150},{x:260,y:185}]);
      assert.deepEqual(result.pos, {x:260,y:185});
      assert.equal(result.zoom, 2);
      assert.deepEqual(result.pan, {x:15,y:20});
      assert.equal(result.disabled, false);
      assert.deepEqual(result.intermediate, {
        layout:!reduced, node:!reduced, viewport:!reduced
      });
      console.log({reduced, ...result});
    }
  } finally { await browser.close(); }
}
suite().catch(error => {console.error(error); process.exitCode = 1;});
