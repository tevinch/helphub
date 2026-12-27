# Turn a saved marimo session into a Jupyter report

If your notebook already has a complete session snapshot from a run you trust, you can export the saved results without running the cells again. This example uses marimo’s own IPYNB converter for the Markdown, cell order and output formatting.

## Export an existing report

Use a separate environment with Python 3.12 for these commands. Keep the notebook and its matching session file together. For example, the snapshot for `trial.py` normally lives at `__marimo__/session/trial.py.json`.

```sh
python -m pip install marimo==0.26.1 nbformat==5.11.1
python saved_report.py trial.py results.ipynb
```

Open `results.ipynb` in Jupyter and inspect the cells without running them. By default, the report puts dependencies before their consumers. For a presentation in document order, use `python saved_report.py trial.py presentation.ipynb --order top-down`. Choose a new file name each time.

The [standard CLI](https://docs.marimo.io/cli/#marimo-export-ipynb) runs cells when you pass `--include-outputs`. Likewise, [export session](https://docs.marimo.io/guides/exporting/sessions/) can run your notebook. Skip both commands when the goal is to reuse an earlier run. In [marimo 0.26.1 edit mode](https://github.com/marimo-team/marimo/blob/0.26.1/marimo/_session/session.py), session caching is enabled with automatic execution on startup off. Save your work and let the cache finish writing. If the file is absent, this script cannot recover a past run.

## How it works

[The script](saved_report.py) loads the saved source with marimo, matches each snapshot record by its code hash to a current cell ID and restores a session view. The [IPYNB converter](https://github.com/marimo-team/marimo/blob/0.26.1/marimo/_convert/ipynb/from_ir.py) gets both the notebook and that view. A standalone `mo.md(r"""# Trial results""")` becomes a Markdown heading. A call that depends on other Python values can remain a code cell with its saved display.

This uses **private APIs in 0.26.1**. It’s for trusted, static reports with complete, successful sessions. It refuses missing results, changes to the set of cell sources or inline script metadata, duplicate cell sources, empty or disabled cells and version mismatches. If your own notebook uses live widgets or temporary files, their data may already be missing from the snapshot.

A matching source cannot tell you whether a dataset, imported module, setting or widget value changed. It also cannot prove all cells ran together. Choose a snapshot from a consistent run, inspect outputs for freshness and check what’s safe to share. Hidden inputs are still present in the notebook.

## Try it on a small example

```sh
python verify.py
```

The [check](verify.py) runs [a toy notebook](report.py) once in a temporary directory. It exports three reports, including one with reordered cache records and different stored cell IDs. It validates the Jupyter files and checks the heading, both output streams, the numeric result, a formatted score, cell order and hidden input. A file records exactly one training call. The check also tries a stale cache, an incomplete cache and an existing destination.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
