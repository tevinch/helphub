import marimo

__generated_with = "0.26.1"
app = marimo.App(width="full")


@app.cell
def _():
    import marimo as mo
    import pandas as pd
    return mo, pd


@app.cell
def _(pd):
    readings = pd.DataFrame({
        "station": [f"Site {number:02d}" for number in range(1, 43)],
        **{
            f"channel_{channel:02d}": [number + channel for number in range(1, 43)]
            for channel in range(1, 26)
        },
    })
    return (readings,)


@app.cell
def _(readings):
    minimum = 36
    view = readings.loc[readings["channel_01"] >= minimum]
    return (view,)


@app.cell
def _(mo, view):
    mo.ui.table(view, page_size=5, show_column_summaries=False, label="Station readings")
    return


if __name__ == "__main__":
    app.run()
