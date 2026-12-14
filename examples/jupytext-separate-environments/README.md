# Use plainb in JupyterLab and Jupytext from Python

For a class that shares a Python environment, keep plainb as the editor and use Jupytext for scripts and conversions. If you cannot change the Lab server settings, you can also use a separate conversion environment.

## One environment for a class

In the environment that runs Lab, install both packages and disable the Jupytext frontend for that environment. These versions were checked together.

```sh
python -m pip install jupyterlab==4.6.7 jupyter-plainb==0.2.3 jupytext==1.19.8
jupyter labextension disable --level=sys_prefix jupyterlab-jupytext
python -c "import sys; print(sys.prefix)"
```

In the directory printed by the last command, add the following to `etc/jupyter/jupyter_server_config.py`. Keep existing settings. The server extension uses an **underscore**, while the Lab extension uses a **hyphen**.

```python
c = get_config()
c.ServerApp.jpserver_extensions.update({"jupyterlab_jupytext": False})
```

Restart the Lab server and reload the browser. This changes server behavior for everyone on that server. Use it where plainb should own text notebook editing and nobody needs Jupytext pairing on save. To undo the change, remove the added server setting, run `jupyter labextension enable --level=sys_prefix jupyterlab-jupytext` and restart Lab.

Open `demo.py` with **Open With → Notebook**, edit a value and save. From the same environment in this example directory, run `python roundtrip.py demo.py` and open the printed script in plainb. In a Firefox check the server exposed the script as a regular file, plainb saved both cells, and a second Lab session reopened a script containing both the saved edit and a further edit made through the Jupytext Python API.

## Separate conversion environment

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
