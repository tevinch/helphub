# Remove an unwanted face from LightCraft

In LightCraft 0.22.0, open **View → People** and double-click the unwanted thumbnail under **Unnamed faces**. This opens the original photo in the loupe.

1. If face outlines are hidden, turn on **View → Loupe Overlay → Face Boxes**.
2. Point inside the outline around the tree, bystander, or other unwanted detection. A small **×** appears just inside its upper-right corner. Click the lower-left part of the **×**, toward the interior of the box. The nearby white square resizes the box. If you see **Resize Face Box** as your last edit, choose **Edit → Undo** and click farther inside the **×**.
3. Press **Escape** to return to **People**. The thumbnail disappears. The photo and its other face regions stay in the library. To restore the removed region immediately, use **Edit → Undo**.

This removes the selected region from the current catalog. Deleting rectangles one at a time can get tedious in a large library. Persistent batch ignore and restore are tracked in [LightCraft #1873](https://github.com/storytold/lightcraft/issues/1873). A manual **Detect Faces** run can create new detections. The background scan remembers which photos it has already processed. [Face recognition in LightCraft 0.22.0](https://github.com/storytold/lightcraft/blob/v0.22.0/docs/faces.md#finding-faces-yourself)

## Try it with sample photos

The check below creates a temporary library and two solid-color images, each with a wanted and an unwanted region in a sidecar. It exercises the shipped headless UI, reopens the catalog, and checks the original images and sidecars. Pass the path to the official 0.22.0 CLI executable. [LightCraft 0.22.0 release](https://github.com/storytold/lightcraft/releases/tag/v0.22.0)

```sh
python3 verify.py /path/to/lightcraft-cli
```

## Optional coffee

This example is free. If it saved you time, a coffee is welcome and entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
