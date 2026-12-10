import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright-core";
const server = createServer(async (req, res) => {
  const path =
    req.url === "/bundle.js"
      ? "bundle.js"
      : req.url === "/heroui.css"
        ? "node_modules/@heroui/styles/dist/heroui.min.css"
        : "index.html";
  res.setHeader(
    "Content-Type",
    path === "bundle.js"
      ? "text/javascript"
      : path.endsWith(".css")
        ? "text/css"
        : "text/html",
  );
  res.end(await readFile(new URL(path, import.meta.url)));
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const browser = await chromium.launch({
  channel: process.env.CHROME_PATH ? undefined : "chrome",
  executablePath: process.env.CHROME_PATH,
  headless: true,
  args: ["--disable-background-networking"],
});
try {
  for (const touch of [false, true]) {
    const context = await browser.newContext({ hasTouch: touch });
    const page = await context.newPage();
    page.on("pageerror", (e) => console.error(e));
    await page.goto("http://127.0.0.1:" + server.address().port);
    const trigger = page.getByRole("button", { name: "File details" });
    const modal = page.getByRole("dialog", { name: "File details" });
    const close = page.getByRole("button", { name: "Close" });
    await page.waitForFunction(
      () => document.styleSheets[0]?.cssRules.length > 0,
    );
    const bbox = await trigger.boundingBox();
    const point = { x: bbox.x + bbox.width / 2, y: bbox.y + bbox.height / 2 };
    const client = await context.newCDPSession(page);
    const down = async () =>
      touch
        ? client.send("Input.dispatchTouchEvent", {
            type: "touchStart",
            touchPoints: [point],
          })
        : (await page.mouse.move(point.x, point.y), page.mouse.down());
    const up = async () =>
      touch
        ? client.send("Input.dispatchTouchEvent", {
            type: "touchEnd",
            touchPoints: [],
          })
        : page.mouse.up();
    await down();
    await up();
    await page.waitForTimeout(650);
    assert.equal(await modal.count(), 0);
    await down();
    if (touch)
      await client.send("Input.dispatchTouchEvent", {
        type: "touchCancel",
        touchPoints: [],
      });
    else {
      await page.mouse.move(point.x + 180, point.y);
      await page.mouse.up();
    }
    await page.waitForTimeout(650);
    assert.equal(await modal.count(), 0);
    for (let i = 0; i < 2; i++) {
      await down();
      await modal.waitFor({ state: "visible", timeout: 2000 });
      await up();
      assert.equal(await modal.count(), 1);
      assert.equal(await page.getByRole("menu").count(), 0);
      await close.click();
      await modal.waitFor({ state: "hidden" });
    }
    console.log(
      touch
        ? "Touch: quick tap, cancel, and two held opens."
        : "Mouse: quick click, leave, and two held opens.",
    );
    await trigger.focus();
    for (const key of ["Enter", "Space"]) {
      await page.keyboard.press(key);
      await modal.waitFor({ state: "visible", timeout: 2000 });
      await page.keyboard.press("Escape");
      await modal.waitFor({ state: "hidden" });
      await page.waitForFunction(
        () => document.activeElement?.textContent === "File details",
      );
    }
    console.log("Enter, Space, Escape, and restored trigger focus passed.");
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}
