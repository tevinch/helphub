import marimo

__generated_with = "0.26.1"
app = marimo.App(width="medium")


@app.cell(hide_code=True)
def _(mo):
    mo.md(r"""# Trial results""")
    return


@app.cell
def _(score):
    score * 100
    return


@app.cell
def _():
    from pathlib import Path
    import sys

    with Path("runs.txt").open("a", encoding="utf-8") as _log:
        _log.write("trained\n")
    score = 0.75
    print("training complete")
    print("example warning", file=sys.stderr)
    return (score,)


@app.cell(hide_code=True)
def _(mo, score):
    mo.Html(f"<b>Score {score}</b>")
    return


@app.cell
def _():
    import marimo as mo

    return (mo,)


if __name__ == "__main__":
    app.run()
