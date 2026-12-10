# Resume a long OCR job at a saved page range

If OCRmyPDF stopped when it reached a page that already had text, use `--mode skip` on the next run. It keeps text pages and OCRs scanned pages. A single run may be all you need:

```sh
ocrmypdf --mode skip --output-type pdf scan.pdf searchable.pdf
```

For a long scan where you also want to survive an interruption, save a complete PDF after each range. Each pass takes the previous checkpoint as its input, processes the next range and carries the other pages forward. OCRmyPDF reads and writes the full document each time, so larger ranges reduce file I/O. Smaller ranges limit the work you might need to repeat. Keep room for several copies.

## Process a document in batches

Use Python 3, OCRmyPDF 17.15.1 on your PATH and a local output directory that supports hard links. Save [checkpoint.py](checkpoint.py) next to your working directory. Keep your original PDF. Choose ranges that cover its actual page count. For a 60-page scan:

```sh
mkdir scan-checkpoints
python3 checkpoint.py scan.pdf 1-20 scan-checkpoints/through-020.pdf
python3 checkpoint.py scan-checkpoints/through-020.pdf 21-40 scan-checkpoints/through-040.pdf
python3 checkpoint.py scan-checkpoints/through-040.pdf 41-end scan-checkpoints/searchable.pdf
```

Run each command after the previous one succeeds. If processing stops during pages 21–40, run the second command again using `through-020.pdf`, then continue with the third. The script creates the named checkpoint only after OCRmyPDF exits successfully and refuses to replace an existing file. After an interruption, only the current range needs another OCR pass. This workflow starts with a source PDF or an existing complete checkpoint. OCRmyPDF has no supported way to reopen the temporary files from an earlier failed single run.

The script selects ordinary PDF output and disables document-wide optimization. Each output still contains every page, in order. With skip mode, a page that already contains text is left alone even if it also contains a scanned image. For a different OCR language, append an installed language such as `--language deu` to each command. Open the final PDF and search for words on a page from each range. Follow any timeout or skipped-page notices in the OCR log.

## Checked with a mixed PDF

With OCRmyPDF 17.15.1, a five-page sample contained four scanned pages and one native text page. The first range made the first scan searchable and preserved the native text. Interrupting Tesseract during the second range left the first checkpoint intact. Restarting that range and completing the last one produced a five-page PDF with all four scans searchable. The original PDF and the first checkpoint retained their original hashes.

[OCRmyPDF cookbook on processing selected pages](https://ocrmypdf.readthedocs.io/en/latest/cookbook.html) · [OCR modes](https://ocrmypdf.readthedocs.io/en/latest/advanced.html)

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
