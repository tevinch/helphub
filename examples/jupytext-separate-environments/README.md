# Use plainb in JupyterLab and Jupytext from Python

Keep the JupyterLab environment in which plainb already opens your text notebooks. Install Jupytext in a second environment for command-line conversion and for Python tools that import it. Both environments can work on files in the same directory.

## Set up the conversion environment

Run these commands from the directory containing this example.

```sh
python3 -m venv .notebook-tools
.notebook-tools/bin/python -m pip install jupytext==1.19.8
```

On Windows, use `py -m venv .notebook-tools` and `.notebook-tools\Scripts\python.exe` for the remaining Python commands. Launch Lab from your existing plainb environment. Jupytext normally installs both a frontend extension and a server-side contents manager into the environment where it is installed. [Jupytext installation guide](https://jupytext.org/getting-started/install/)

## Edit and convert the same file

1. In JupyterLab, right-click `demo.py` and choose **Open With → Notebook**. Change one value in `counts` and save.
2. Run the following command from this example directory.

   ```sh
   .notebook-tools/bin/python roundtrip.py demo.py
   ```

3. Open the printed `.py` path in plainb using **Open With → Notebook**. The markdown cell and the code cell will include the saved content. The new directory also contains the intermediate `.ipynb`.

Each run creates a fresh directory. The script calls the Jupytext CLI to convert the text notebook, uses the Python API to write a percent-format copy, then compares cell types, order and source text in both outputs. This example works with notebook inputs. Use `.ipynb` for retained execution outputs. [Jupytext CLI](https://jupytext.org/using/cli/) · [plainb's notebook editor](https://github.com/notebook-link/jupyter-plainb#usage)

Checked with JupyterLab 4.6.7, jupyter-plainb 0.2.3 and Jupytext 1.19.8.

## Optional coffee

This example is free. If it saved you time, a coffee is welcome and entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
