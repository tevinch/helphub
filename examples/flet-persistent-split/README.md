# Resize Flet panes without losing scroll position

Using Shadcn panels on [Flet 1.2.0](https://github.com/flet-dev/flet/issues/7095#issuecomment-8080319950)? Set [`ResizablePanel.size` and `content`](https://flet.dev/docs/controls/shadcnui/resizablepanel/) directly. For an 80/20 split, use `0.8` and `0.2`. The group’s `on_resize` reports the new sizes after a drag. The older `default_size` property is deprecated.

## Row layout for Flet 1.1.4

Keep the left and right containers mounted in the same Flet `Row`. Update their widths together when the divider moves or a preset is selected. Replace `details.content` when the right pane needs a new view. The left container keeps the same `ListView` and its scroll position.

The [app](app.py) uses standard Flet controls. `ResizablePanel.default_size` sets the starting size of a Shadcn panel. This example implements the updateable layout with a `Row`, two `Container`s, and a `GestureDetector`. You can still put Shadcn controls inside those containers where your app already supports them.

## Run the example

Use Python 3.10 or newer. In this directory, run:

```sh
python -m venv .venv
```

Activate the environment with `source .venv/bin/activate` on macOS or Linux, or `.\.venv\Scripts\Activate.ps1` in PowerShell. Then run:

```sh
python -m pip install -r requirements.txt
python app.py
```

Open [the local app](http://127.0.0.1:8550) if it does not open automatically. The pins select the `flet` and `flet-web` distributions at 1.1.4. The example serves its browser files locally.

Scroll partway down the blue records pane. Click **Review 50/50** and **Preview 65/35**. The pane widths and details text change, and the same records stay in view. Drag the blue divider to resize between 20/80 and 80/20. The same ratio is used to recalculate widths when the browser window resizes. The fixed row height and single-line records keep the visible list position stable as width changes.

The two buttons, divider, and resize handler share the same sizing calculation. `DragUpdateEvent.primary_delta` is the change since the previous horizontal drag event. The divider handler divides it by the total pane width, excluding the divider. Keep one instance of each pane and the list per page so one session's switches and drags never affect another.

[ResizablePanel](https://flet.dev/docs/controls/shadcnui/resizablepanel/) · [GestureDetector](https://flet.dev/docs/controls/gesturedetector/) · [ListView](https://flet.dev/docs/controls/listview/)

## Optional coffee

If this example saved you some time and you'd like to buy me a coffee, a contribution is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
