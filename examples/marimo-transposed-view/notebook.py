import marimo

__generated_with = "0.26.0"
app = marimo.App(width="full")


@app.cell
def _():
    import marimo as mo
    import pandas as pd

    from preview import frame_table

    return frame_table, mo, pd


@app.cell
def _(pd):
    frame = pd.DataFrame(
        {
            "units": pd.array([3, 7, pd.NA, 17, 5], dtype="Int64"),
            "ready": pd.array([True, False, pd.NA, True, False], dtype="boolean"),
            "note": pd.array(
                ["<b>literal</b> & plum", "café 雪", None, "keep", "hidden"],
                dtype="string",
            ),
            "measured": pd.array(
                [pd.Timestamp("2026-11-01T09:30:00Z"), pd.NaT, pd.NaT, pd.NaT, pd.NaT],
                dtype="datetime64[ns, UTC]",
            ),
            **{
                f"station {station}": [station + sample for sample in range(5)]
                for station in range(1, 15)
            },
        },
        index=["batch", "batch", "A & B", "last", "not shown"],
    )
    return (frame,)


@app.cell
def _(mo):
    transpose = mo.ui.switch(label="Transpose preview")
    transpose
    return (transpose,)


@app.cell
def _(frame, frame_table, mo, transpose):
    mo.Html(frame_table(frame, transpose=transpose.value, max_rows=4, max_columns=16))
    return


@app.cell
def _(frame, mo):
    mo.md(f"Units total from source: **{frame['units'].sum()}**")
    return


if __name__ == "__main__":
    app.run()
