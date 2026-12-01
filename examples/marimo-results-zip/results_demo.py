import marimo

__generated_with = "0.26.0"
app = marimo.App(width="medium")


@app.cell
def _():
    import marimo as mo

    from archive_results import archive_results

    return archive_results, mo


@app.cell
def _(mo):
    version = mo.ui.dropdown(
        options=["First run", "Second run"], value="First run", label="Fixture version"
    )
    generate = mo.ui.run_button(label="Generate sample outputs")
    mo.vstack([version, generate])
    return generate, version


@app.cell
def _(generate, mo, version):
    mo.stop(not generate.value)

    source = mo.notebook_dir() / "demo-output" / "results"
    nested = source / "nested"
    (nested / "empty").mkdir(parents=True, exist_ok=True)
    label = version.value
    (source / "summary.txt").write_text(f"{label}\n", encoding="utf-8")
    (nested / "café.bin").write_bytes(b"\x00\xff" + label.encode("utf-8"))
    mo.md(f"Generated sample outputs for **{label}**.")
    return (source,)


@app.cell
def _(mo):
    build_zip = mo.ui.run_button(label="Build results.zip")
    build_zip
    return (build_zip,)


@app.cell
def _(archive_results, build_zip, mo, source):
    mo.stop(not build_zip.value)

    saved_zip = archive_results(source)
    mo.md(f"Ready for download in **Files** → **demo-output** → **{saved_zip.name}**.")
    return


if __name__ == "__main__":
    app.run()
