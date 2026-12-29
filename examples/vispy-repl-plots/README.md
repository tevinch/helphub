# Open another VisPy figure without restarting Python

For a standalone REPL where the first plot works but the next one cannot get a Qt OpenGL context, put the GUI in a short-lived Python process. This gives each call a fresh Qt application. Your variables stay in the original interpreter.

Save [plot_once.py](plot_once.py) in your working directory. Use a local desktop with working OpenGL. The example was checked on macOS with Python 3.12.4.

```sh
python -m pip install vispy==0.17.0 PySide6-Essentials==6.12.1 numpy==2.6.0
python
```

In that prompt, close the first window before entering the next line.

```pycon
>>> from plot_once import show_plot
>>> samples = [2, 5, 3, 7]
>>> _ = show_plot(samples)
>>> _ = show_plot(samples[::-1])
>>> samples
[2, 5, 3, 7]
```

## Where to put your plot code

`show_plot` sends a small sequence of finite numbers to the child over standard input. Replace the line plot in `draw` with your own figure construction. Keep the imports, figure and event loop in the child. The parent waits until the child exits, so this approach trades startup time for isolation. Large arrays will be expensive to copy as JSON.

If you just want to keep exploring the same figure, updating its data within one running event loop can be cheaper. Closing a [VisPy canvas](https://vispy.org/api/vispy.app.canvas.html) releases that window. It does not guarantee that Qt and the graphics driver have the same state as a fresh interpreter. A separate process won't fix a context that fails on the first plot too.

## Check two complete runs

Run `python verify.py` from this folder. It briefly opens two desktop windows and closes each from a Qt timer. The check requires two different child processes, real draw and close events, red pixels with opposite slopes in the rendered frames, successful exits and the same parent with its original data. It also checks the child output for the reported context warnings.

## Optional coffee

If this helped, you’re welcome to buy me a coffee. It’s entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
