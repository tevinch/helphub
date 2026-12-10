# Bake ambient occlusion without a neighboring mesh

In TextureCraft 0.7.3, ticking one texture set selects the **output**. For ambient occlusion (AO), the default **Self Occlusion → Always** still lets rays hit other geometry. Hiding a mesh in the viewport can therefore leave its shadow in the bake.

1. Give the target and the neighboring object distinct mesh names in the source model. In the sample they are `Floor_low` and `Cover_low`.
2. Open Bake mode, tick the target texture set, and select the **Ambient Occlusion** baker.
3. In its map parameters, set **Self Occlusion** to **Only Same Mesh Name** and bake the selected set. If several sets share synced AO settings, check that selection before changing them.

The matcher compares mesh names after removing the configured low/high suffixes. This setting filters the AO rays. Two texture sets on parts with the same matching name can still occlude one another. For exact isolation in that case, export a copy containing only the target geometry, keeping its UVs and material assignment, and bake that copy in a separate TextureCraft project. Other bakers have their own settings.

## Compare the two bakes

Open `model.obj` to try two named meshes with separate materials. A cover sits a short distance above the floor. Both meshes have UVs. The check below uses the released CLI's CPU baker in a temporary directory. It bakes only the floor in all three cases and reads the actual AO output through TextureCraft's mesh-map export preview.

```sh
python3 check_bake.py /path/to/texturecraft-cli
```

With the default ray filter the 64 × 64 preview ranges from 61 to 249 on a scale of 0 to 255. With the mesh-name filter all 4,096 samples match a control project containing just the floor. The original project stays intact.

[TextureCraft baking options](https://github.com/storytold/texturecraft/blob/v0.7.3/crates/bake/README.md)

## Optional coffee

This example is free. If it saved you time, a coffee is welcome and entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
