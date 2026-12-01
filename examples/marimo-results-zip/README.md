# Download a marimo results folder as one ZIP

Create a ZIP beside your notebook's output directory. marimo's **Files** panel can then download the archive as a regular file, with the original directory structure inside it. The editor's `server.disable_file_downloads` setting still controls whether the native Download action is available. [Files panel](https://docs.marimo.io/guides/editor_features/panels/) · [Download setting](https://docs.marimo.io/api/configuration/#serverdisable_file_downloads)

## Try the notebook

Save the files in this example together in a fresh directory. From that directory, start the Python editor. The example was checked with Python 3.12 and marimo 0.26.0.

```sh
python -m pip install marimo==0.26.0
python -m marimo edit results_demo.py
```

1. Run all cells if the notebook controls are missing. Choose **First run**, then click **Generate sample outputs** and **Build results.zip**.
2. Open **Files**, refresh the file list if needed, and expand `demo-output`. Open the menu for `results.zip` and choose **Download**.
3. Open the ZIP to find `summary.txt`, `nested/café.bin`, and the empty `nested/empty/` directory. Try **Second run** and repeat the two buttons to download the updated output.

## Use your own output

Copy [archive_results.py](archive_results.py) beside your notebook. Add a cell with the following code and run it after your output files are ready. Adjust the path to the directory your notebook generated.

```python
import marimo as mo

from archive_results import archive_results

archive_results(mo.notebook_dir() / "results")
```

The helper writes `results.zip` beside `results/`. Each successful run replaces the previous ZIP. File paths inside the archive start at the contents of `results/`. If a symbolic link or a non-regular file is present, archiving stops and any previous ZIP stays in place. Use it with the output directory you control after your writes have finished.

Open the ZIP's own file menu in `marimo edit`. This workflow uses the editor's Files panel. You can run the archive tests with `python -m unittest -v`.

## Optional coffee

If this saved you some time, you're welcome to buy me a coffee. It's entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
