import marimo

app = marimo.App()


@app.cell
def _():
    from datetime import date

    import marimo as mo
    import polars as pl

    data = pl.DataFrame({
        "id": ["0002", "0003", "0004", "0007"],
        "date": [date(2026, 10, day) for day in (1, 15, 21, 31)],
        "amount": [-12.5, 42.0, 5.0, 1234567.89],
        "rate": [0.001, 0.25, 0.25, 3.1416],
        "group": ["Café", "Other", "Café", "Café"],
        "note": ["=1+2", "other group", "exclude by rate", "contains; a separator"],
    })
    mo.ui.table(data, selection="multi", show_download=True)
    return


if __name__ == "__main__":
    app.run()
