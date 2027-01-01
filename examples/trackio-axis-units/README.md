# Put units on Trackio charts while keeping short metric keys

Keep sending numbers to `eval/latency` and `train/gpu_mem`. For readers, add a labeled Matplotlib figure to the same run with [Trackio's Html media type](https://github.com/gradio-app/trackio/blob/trackio@0.47.1/trackio/media/html.py). Trackio stores the figure as SVG. It needs no external chart script.

## Try it

In a fresh Python 3.12 environment, run the following commands from this folder.

```sh
python -m pip install trackio==0.47.1 matplotlib==3.11.2
python demo.py
trackio show --project unit-demo
```

Open **Media & Tables → report/units**. The two y-axes read “Latency (ms)” and “VRAM (GB)”. For a shared dashboard, use the media page URL from the address bar on the host your readers can access. The local path is `/media?project=unit-demo`. Keep normal access controls in place.

The **Metrics** tab still contains the ordinary scalar series. To inspect the history, run

```sh
trackio query project --project unit-demo --sql 'SELECT step, metrics FROM metrics ORDER BY step'
```

[demo.py](demo.py) adds the figure to the last scalar payload, so it needs no extra training step. Call `summary` with your own list of (step, values) pairs and mapping of keys to axis titles. For long runs, sample the history and save a summary at selected checkpoints. Each snapshot takes space. Choose labels that match the numbers already logged. Changing a label performs no unit conversion.

This is a separate static report. It leaves built-in metric charts, their interactive controls and key filters unchanged. The optional `python verify.py` runs in temporary Trackio storage, checks the CLI query and reads both y-axis titles back from the stored report.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
