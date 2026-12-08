"""Keep text left-aligned and display numeric cells at the right edge."""
from rich.text import Text
from textual.app import App, ComposeResult
from textual.widgets import DataTable

ROWS = [
    ("A", 1),
    ("AB", 12),
    ("ABC", 123),
    ("ABCD", 1234),
    ("ABCDE", 12345),
    ("Zero", 0),
    ("Negative", -12),
    ("Missing", None),
]


class TableApp(App):
    """A table with ordinary text labels and right-aligned numeric values."""

    def compose(self) -> ComposeResult:
        yield DataTable()

    def on_mount(self) -> None:
        table = self.query_one(DataTable)
        table.add_columns("string", "number")
        for label, number in ROWS:
            cell = Text("" if number is None else str(number), justify="right")
            table.add_row(label, cell)


if __name__ == "__main__":
    TableApp().run()
