# Rotate a Flet image and keep its edges clickable

`rotate` transforms a control when Flutter paints it. Its parent continues to lay it out at its original size. For turns of 90°, 180° or 270°, put the image inside `ft.RotatedBox` and wrap that box in a `GestureDetector`. An odd number of quarter turns exchanges the width and height during layout, so the detector now covers the visible rectangle. [Flet RotatedBox](https://flet.dev/docs/controls/rotatedbox/) · [Flet GestureDetector](https://flet.dev/docs/controls/gesturedetector/)

[rotate_edges.py](./rotate_edges.py) uses the tap’s `local_position` in that outer detector. It compares the tap to the visible left, top and right edges. A tap within 18 logical pixels of the nearest of those edges turns the image counterclockwise, halfway around, or clockwise respectively. The middle and the bottom middle do nothing. The example gives the top priority at exact corner ties.

## Run the example

With Python 3.10 or later, run these commands in this folder. Open the local URL shown in the terminal.

```sh
python -m pip install "flet[web]==1.1.4"
FLET_FORCE_WEB_SERVER=1 FLET_SERVER_IP=127.0.0.1 FLET_SERVER_PORT=8550 python rotate_edges.py
```

The 120 × 200 sample image has different colors in each corner. After a left-edge tap it is 200 × 120. Click its new right edge, outside the original 120-pixel width, to return it to portrait. Click the top to turn it upside down. To use another image, set `WIDTH` and `HEIGHT` to the image's displayed dimensions and provide enough room for both orientations.

## Check the rendered result

Leave the app running. With Google Chrome installed, run the following in another terminal. Set `SAMPLE_URL` if you chose a different port.

```sh
python -m pip install "playwright>=1.55,<2" "Pillow>=12.1,<14"
python check_edges.py
```

The browser check locates the image by its painted colors, clicks its current visible edges and checks the four corners and bounding rectangle after every turn. It also checks that a center click and an outside click leave the image as it was.

## Optional coffee

The example is free. If it saved you time, a coffee is welcome and entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
