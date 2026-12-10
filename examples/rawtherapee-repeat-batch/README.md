# Render a RawTherapee queue again

Save the pending queue before its first export. Later, you can render the same selection as TIFFs for printing or as JPEGs for previews, without having to find the photos again. The archive keeps the original file paths, their order and the processing profile from each queued entry. The raw files stay where they are.

## Save a batch

In RawTherapee, turn off **Auto-start** in the Queue tab. In the File Browser, select the photos and press **Ctrl+B** to add them to the ordinary processing queue. Keep the queue stopped until this command succeeds:

```sh
python3 repeat_batch.py save "/path/to/RawTherapee/config/batch/queue.csv" studio-session.zip
```

Use the `batch/queue.csv` in your RawTherapee settings directory. If you use `RT_SETTINGS`, look under that directory. Otherwise the parent settings directory depends on your operating system, installed version and packaging. Make this the normal start-of-export step for **every** queue, even when you expect to export only once. Give each ZIP a new name, for example `2026-12-11-studio-morning.zip`. After the command reports the number of saved photos, start the usual GUI export. If you later need a different format, pick the relevant archive and list its contents.

A completed queue has already discarded its pending entries and temporary profiles. Start saving batches before export to build a history. The archive does not contain the original photos, external profiles, LUTs or auxiliary files that the saved edits refer to. Keep those available at their original locations. The ZIP contains local photo paths and processing settings.

## Print, preview or select individual photos

Use Python 3.10 or newer, make `rawtherapee-cli` available on your PATH, and use a local filesystem that supports hard links. Each render needs a new output directory. Its parent must already exist.

```sh
python3 repeat_batch.py list studio-session.zip
python3 repeat_batch.py render studio-session.zip tif print-tiffs
python3 repeat_batch.py render studio-session.zip jpg preview-jpegs
python3 repeat_batch.py render studio-session.zip jpg selected-previews --only 2 4
```

`list` prints the numbers used by `--only`. The TIFF setting produces 16-bit integer output. The JPEG setting uses quality 92. Each name starts with its original queue position, so photos with the same filename in different folders remain distinct. Rendering uses the saved queue profiles even if the edits beside the originals have since changed. It uses ordinary quality processing, and it rejects fast-export queue entries.

After an interrupted render, the output directory can contain completed photos. Check them and run the remaining numbers with `--only` in a new directory. The script refuses an existing destination. It reads RawTherapee 5.13's queue format and saves neither the original export filenames nor its format and quality overrides.

With RawTherapee 5.13, two DNGs with different exposure adjustments were queued and exported in the GUI. Once the queue and temporary PP3s had been cleared, the archive produced two previews, a single preview was rendered by its saved number, and a second TIFF render matched the first in all 16-bit pixel values. The original DNGs remained unchanged.

[RawPedia command-line options](https://rawpedia.pixls.us/command-line_options/) · [RawTherapee 5.13 queue reader and writer](https://github.com/RawTherapee/RawTherapee/blob/5.13/rtgui/batchqueue.cc)

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
