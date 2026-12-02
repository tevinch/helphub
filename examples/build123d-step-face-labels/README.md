# Name faces in a build123d STEP solid

Use Open CASCADE's STEP transfer map to name selected faces in the solid you are exporting. Each name goes on an `ADVANCED_FACE` entity in the solid's shell. The STEP document keeps the solid's product name.

## Run the example

```sh
python -m pip install "build123d==0.13.0" "cadquery-ocp-novtk==8.0.1.1.0"
python export_face_labels.py named-block.step
```

Choose a new output name in a folder on a filesystem that supports hard links. The script writes the complete STEP file to a temporary file in that folder before making the final name available. The helper raises `FileExistsError` for an existing file or symlink at the output name. The command line reports the path conflict.

The example sews six independently copied planar faces into a shell and makes a 7 × 11 × 13 mm solid. It follows the sewing history for the two named inputs and writes **bottom datum** on the face at `z = 0` and **right wall** on the face at `x = 7`.

## Use it with a solid

Call `export_face_labels(solid, [(face, "face name")], path)` with the build123d `Face` instances that belong to the final solid. Provide distinct, printable ASCII names. If the operation that assembled the solid replaced a face, resolve the original face through that operation's topology history first. The example uses `BRepBuilderAPI_Sewing.Modified` to do this, then checks that each mapped face occurs exactly once in the final solid.

If you have the original named faces and still need to sew them, pass them to `sew_labeled_solid`:

```python
from export_face_labels import export_face_labels, sew_labeled_solid

solid, mapped_names = sew_labeled_solid(labeled_faces)
solid.label = "My part"
export_face_labels(solid, mapped_names, "my-part.step")
```

The export puts the solid in an XDE document, transfers it once, and uses `STEPConstruct.FindEntity_s` to find the already-bound STEP entity for each selected face. It assigns the name before calling `Write`. The solid and its boundary faces are the only geometry exported. This example covers one valid solid in millimeters with a body name and selected face names. Assemblies, styling, and the way individual CAD applications display face names are outside the example's scope.

On build123d 0.13.0 with OCP 8.0.1.1.0, the exported file has one named product, one solid, and six faces. A STEP reader located both names on their expected planes, and the solid reimported at 1,001 mm³ with the original bounds.

[Open CASCADE sewing history](https://occt3d.com/dev/doc/refman/html/class_b_rep_builder_a_p_i___sewing.html) · [Open CASCADE STEP shape-to-entity mapping](https://occt3d.com/dev/doc/refman/html/class_s_t_e_p_construct.html)

## Optional coffee

If this example saved you some time and you'd like to buy me a coffee, a contribution is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
