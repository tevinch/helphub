# Drag an image in SunEditor and keep a percentage width

Start a block image at **50% width and automatic height**. Leave the regular resize handles enabled. In SunEditor 3.4.3, dragging a corner of that image keeps its width in percent.

## Configure the image plugin

Add these [image options](https://suneditor.com/options) to your editor. This example uses the browser distribution.

```js
const editor = SUNEDITOR.create('#editor', {
  plugins: [SUNEDITOR.plugins.image],
  buttonList: [['undo', 'redo', 'image']],
  image: {
    canResize: true,
    showHeightInput: true,
    percentageOnlySize: false,
    defaultWidth: '50%',
    defaultHeight: 'auto'
  }
})
```

For an **existing image with a fixed width**, select the image, open its resize menu and choose **50%** once. Then drag a corner to the size you want. The default width applies to new images.

The two settings do different jobs. `percentageOnlySize` restricts the dialog and hides the handles. With that flag off, [the corner drag checks the image's current width and height](https://github.com/JiHong88/suneditor/blob/3.4.3/src/modules/contract/Figure.js#L1546-L1564). A fixed height or a rotated image can take a different path. Use an unrotated block image and let its aspect ratio determine its height.

## Save the draft and preview the message

```js
const draft = editor.$.html.get()
// Later, reopen this draft in the same editor.
editor.$.html.set(draft)
```

Look for the percentage on the **outer image container**. A figure and image set to `width: 100%` fill that container. Applying the same percentage again to the image would shrink it twice.

SunEditor measures the drag against the editor's inner width. When rendered, the percentage is relative to the containing block. For a single-column email, compose at full width and put the saved body in a full-width cell. If you edit inside a padded or narrower cell, the image may appear smaller after you release the handle.

1. In an empty folder, save [index.html](index.html) and run `npm install --ignore-scripts --no-save suneditor@3.4.3`.
2. Open the file in a browser. Select the sailboat and drag a corner.
3. Choose **Save draft**. Compare the stored percentage with the two previews. Both render the same draft inside a table set to 100% width. The preview copy resets the browser's default figure margin.
4. Choose **Reload saved draft**, drag again and save. The text stays in the message and the new percentage replaces the previous one.

The demo stores the draft in the tab and uses a local image. It sends no email. For delivery, keep the inline widths through your email formatter and test with the image hosting and mail clients you use.

## Checks

In Chromium with 3.4.3, two successive corner drags with a reload between them saved 40.67% and 59.62%. The first image measured about 260 px in the 640 px cell and 130 px in the 320 px cell. Starting with a 280 × 140 px image, choosing 50% and then dragging saved 38.63%. With `percentageOnlySize: true`, the corner handle was hidden. These are browser measurements, with no inbox compatibility claim.

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
