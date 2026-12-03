# Add a dynamic custom-font watermark in Stirling PDF

Render the label to a transparent PNG at the time you process each document, then pass it to Stirling PDF's image watermark tool. This gives you a different label per file, with a font you already have, using the same server endpoint for each document.

## Generate the label

Install Pillow in a Python environment and use a font file available on that machine.

```sh
python -m pip install Pillow
python make_watermark.py --font '/path/to/YourFont.ttf' \
  --text 'DRAFT 2026-12-03' watermark.png
```

The script accepts a single line of up to 100 characters. The PNG contains black text and a transparent background. Generate it again with the next document's label. Keep the font available to the script and use a font whose license permits the intended output.

## Apply it with Stirling PDF

With a local Stirling PDF server and an input file named `drawing.pdf`, run:

```sh
curl --fail --silent --show-error \
  --form 'fileInput=@drawing.pdf;type=application/pdf' \
  --form 'watermarkType=image' \
  --form 'watermarkImage=@watermark.png;type=image/png' \
  --form 'fontSize=24' --form 'rotation=30' --form 'opacity=0.25' \
  --form 'widthSpacer=50' --form 'heightSpacer=100' \
  --form 'convertPDFToImage=false' \
  --output drawing-watermarked.pdf \
  'http://127.0.0.1:8080/api/v1/security/add-watermark'
```

Use your server's address and port. For a GUI workflow, choose **Image** in **Add Watermark** and select the generated PNG. In image mode, `fontSize` sets the image height in PDF points and the image keeps its aspect ratio. Spacing is calculated before the tiles rotate, so some repeats can reach past the page edges. Preview the narrowest page and reduce the size or shorten the label if none of the complete stamps fit.

The stamp is an image, so its lettering is not selectable or searchable. Keep `convertPDFToImage=false` to preserve the page content as PDF objects. The example uses an unsigned PDF.

Verified against the Stirling PDF 3.5.0 server JAR with two different Arial Black labels on a two-page sample. The four resulting pages kept the original selectable text and page dimensions and gained the corresponding transparent image watermark at 25% opacity.

[Stirling PDF Add Watermark documentation](https://www.stirling.com/tools/add-watermark) · [REST API](https://docs.stirlingpdf.com/Developers/API/)

## Optional coffee

If this example saved you some time and you'd like to buy me a coffee, a contribution is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
