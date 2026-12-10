"""Exercise the running example with real pointer input and inspect its painted result."""

import os
from io import BytesIO
from time import monotonic

from PIL import Image
from playwright.sync_api import sync_playwright

COLORS = [(224, 82, 82), (37, 150, 104), (49, 102, 210), (237, 185, 54)]
# Each entry describes the top-left, top-right, bottom-left, bottom-right colors.
ORDERS = ["0123", "2031", "3210", "1302"]


def painted_tile(page):
    image = Image.open(BytesIO(page.screenshot())).convert("RGB")
    mask = Image.new("1", image.size)
    mask.putdata([color in COLORS for color in image.get_flattened_data()])
    bounds = mask.getbbox()
    if bounds is None:
        return None
    left, top, right, bottom = bounds
    width, height = right - left, bottom - top
    colors = [
        image.getpixel((left + width * x // 4, top + height * y // 4))
        for x, y in [(1, 1), (3, 1), (1, 3), (3, 3)]
    ]
    if any(color not in COLORS for color in colors):
        return None
    return bounds, "".join(str(COLORS.index(color)) for color in colors)


def wait_for_turn(page, turns):
    deadline = monotonic() + 20
    while monotonic() < deadline:
        state = painted_tile(page)
        if state and state[1] == ORDERS[turns]:
            left, top, right, bottom = state[0]
            expected = (200, 120) if turns % 2 else (120, 200)
            assert (right - left, bottom - top) == expected
            return state[0]
        page.wait_for_timeout(100)
    raise AssertionError(f"Expected orientation {turns}, last painted state {state}")


def check(page):
    page.goto(os.environ.get("SAMPLE_URL", "http://127.0.0.1:8550"))
    turns = 0
    for edge, change in [
        ("left", -1), ("right", 1), ("top", 2), ("left", -1),
        ("top", 2), ("right", 1), ("center", 0), ("outside", 0),
    ]:
        left, top, right, bottom = wait_for_turn(page, turns)
        middle_x, middle_y = (left + right) // 2, (top + bottom) // 2
        points = {
            "left": (left + 4, middle_y),
            "right": (right - 4, middle_y),
            "top": (middle_x, top + 4),
            "center": (middle_x, middle_y),
            "outside": (left - 5, middle_y),
        }
        page.mouse.click(*points[edge])
        if change == 0:
            page.wait_for_timeout(350)
        turns = (turns + change) % 4
        bounds = wait_for_turn(page, turns)
        print(f"{edge}: quarter_turns={turns}, painted bounds={bounds}")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        try:
            check(browser.new_page(viewport={"width": 700, "height": 550},
                                   device_scale_factor=1))
        finally:
            browser.close()
