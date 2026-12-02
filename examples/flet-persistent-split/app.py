import flet as ft


PAGE_PADDING = 16
DIVIDER_WIDTH = 12
MIN_SHARE = 0.2
PANE_HEIGHT = 280
PANE_TEXT_COLOR = "#202124"


def main(page: ft.Page):
    page.title = "Persistent split pane"
    page.padding = PAGE_PADDING

    record_list = ft.ListView(
        item_extent=28,
        controls=[
            ft.Text(f"Record {number:03}", no_wrap=True, color=PANE_TEXT_COLOR)
            for number in range(1, 81)
        ],
    )
    records = ft.Container(content=record_list, bgcolor="#E1EFFE")
    details = ft.Container(
        content=ft.Text("Details: Overview", color=PANE_TEXT_COLOR),
        bgcolor="#FEF3C7",
        padding=8,
    )
    ratio_label = ft.Text()
    left_share = 0.8
    viewport_width = page.width or 800

    def set_split(requested_share: float):
        nonlocal left_share
        left_share = max(MIN_SHARE, min(1 - MIN_SHARE, requested_share))
        pane_width = max(0, round(viewport_width) - 2 * PAGE_PADDING - DIVIDER_WIDTH)
        records.width = round(pane_width * left_share)
        details.width = pane_width - records.width
        ratio_label.value = f"Records {left_share:.0%} · Details {1 - left_share:.0%}"

    async def adjust_split(event: ft.DragUpdateEvent):
        pane_width = records.width + details.width
        if pane_width and event.primary_delta is not None:
            set_split(left_share + event.primary_delta / pane_width)

    async def resize(event: ft.PageResizeEvent):
        nonlocal viewport_width
        viewport_width = event.width
        set_split(left_share)

    async def show_review(_event):
        details.content = ft.Text("Details: Review", color=PANE_TEXT_COLOR)
        set_split(0.5)

    async def show_preview(_event):
        details.content = ft.Text("Details: Preview", color=PANE_TEXT_COLOR)
        set_split(0.65)

    divider = ft.GestureDetector(
        content=ft.Container(width=DIVIDER_WIDTH, bgcolor="#527FA9"),
        mouse_cursor=ft.MouseCursor.RESIZE_LEFT_RIGHT,
        on_horizontal_drag_update=adjust_split,
    )
    page.on_resize = resize
    set_split(left_share)
    page.add(
        ft.Text("Persistent split pane", size=22),
        ft.Text("Drag the divider or use the layout buttons."),
        ft.Row(
            [
                ft.Button("Review 50/50", on_click=show_review),
                ft.Button("Preview 65/35", on_click=show_preview),
            ],
            wrap=True,
        ),
        ratio_label,
        ft.Row(
            [records, divider, details],
            spacing=0,
            height=PANE_HEIGHT,
            vertical_alignment=ft.CrossAxisAlignment.STRETCH,
        ),
    )


if __name__ == "__main__":
    ft.run(main, view=ft.AppView.WEB_BROWSER, host="127.0.0.1", port=8550, no_cdn=True)
