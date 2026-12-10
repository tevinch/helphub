from pathlib import Path

import flet as ft

WIDTH, HEIGHT = 120, 200
EDGE = 18


def main(page: ft.Page):
    page.title = "Rotate at the visible edge"
    image = ft.Image(
        src=Path(__file__).with_name("tile.png").read_bytes(),
        width=WIDTH,
        height=HEIGHT,
    )
    box = ft.RotatedBox(content=image, quarter_turns=0)

    def rotate_at_edge(event: ft.TapEvent):
        point = event.local_position
        if point is None:
            return

        width, height = (HEIGHT, WIDTH) if box.quarter_turns % 2 else (WIDTH, HEIGHT)
        x, y = point.x, point.y
        if not (0 <= x < width and 0 <= y < height):
            return

        # Choose the nearest supported edge. At an exact tie, the top wins.
        distance, change = min(
            [(y, 2), (x, -1), (width - x, 1)],
            key=lambda edge: edge[0],
        )
        if distance > EDGE:
            return

        box.quarter_turns = (box.quarter_turns + change) % 4
        box.update()

    detector = ft.GestureDetector(content=box, on_tap_up=rotate_at_edge)
    page.add(
        ft.Text("Tap the left, top or right edge to turn the image."),
        ft.Container(content=detector, alignment=ft.Alignment.CENTER, height=300),
    )


if __name__ == "__main__":
    ft.run(main, view=ft.AppView.WEB_BROWSER, no_cdn=True)
