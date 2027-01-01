"""Use a real browser to check displayed values, the raw sum and exported JSON."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    page = browser.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(Path("index.html").resolve().as_uri())
    for valid in [False, True, False]:
        rows = page.evaluate("matrix()")
        west = 90 if valid else 0
        assert rows[3][2:] == [140, "", 140, 140]
        assert rows[4][2:] == ["", 50, 50, 50]
        assert rows[5][2:] == [100, 0, 190, 190]
        assert rows[6][2:] == [90, "", 90, 90]
        assert rows[7][2:] == [west, "", 90, 90]
        assert rows[8][2:] == [100 + west, 0, 280, 280]
        assert page.evaluate("pivot.getCellOriginValue(2, 8)") == 230
        with page.expect_download() as data:
            page.locator("#export").click()
        assert json.loads(data.value.path().read_text()) == rows
        page.locator("#toggle").click()
    assert not errors, errors
    print(browser.version, "Three data states and three exports verified.")
    browser.close()
