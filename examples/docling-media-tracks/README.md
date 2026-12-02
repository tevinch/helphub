# Keep WebVTT cues with HTML media in Docling

Convert a local HTML page and its authored captions, subtitles and descriptions into one Docling document. Cue text stays at the media’s position between the surrounding paragraphs. The JSON export keeps timing, speaker and cue identifiers alongside the original media reference.

## Run the example

The example uses the HTML extra for Docling Slim 2.156.0 and Docling Core 2.109.0. It was tested with Python 3.12.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install --only-binary :all: -r requirements.txt
```

```sh
python convert_tracks.py fixtures/tour.html \
  --track c.vtt fixtures/c.vtt \
  --track d.vtt fixtures/d.vtt \
  --track a.vtt fixtures/a.vtt
```

The Markdown contains the tour’s captions, the visual description and the station transcript in their original page order. The authored fallback paragraphs and notes links stay near their media. Add `--format json` to the same command for the nested tracks and cue metadata.

## Use it on your HTML

Use a UTF-8 page with standalone video or audio elements. Pass each caption file yourself with `--track SRC VTT_PATH`, using the `src` string from the HTML. The recipe takes the first selected default of each supported kind, or the first entry of that kind when there is no default. A missing `kind` counts as subtitles. Chapters and metadata are skipped.

Each standalone media element gets an anchor in a temporary copy of the page. The HTML backend converts the surrounding markup, including authored fallback content. The native WebVTT converter reads the supplied cue data, and `insert_track` and `add_node_items` attach that data at the original media position. The source file stays intact, and the JSON origin records the original HTML hash. [DocumentConverter](https://docling-project.github.io/docling/reference/document_converter/) · [DoclingDocument](https://docling-project.github.io/docling/reference/docling_document/)

The JSON field `html__text_track` under a child track’s `meta` records the kind, language, label and original track reference. Markdown export hides this custom metadata while retaining readable cue text and formatting. If using `convert_with_tracks` directly, pass `blocked_meta_names={"html__text_track"}` to `export_to_markdown` for the same result.

The media references are kept as links in the data. The caller supplies the only caption files this example reads, each capped at 1 MiB. A missing mapping, an over-limit file or input rejected by the WebVTT converter yields a warning and leaves the media parent in place. Docling’s image fetching and browser rendering are disabled. This workflow covers local HTML. EPUB extraction and fetch policy for remote tracks are separate integration work.

## Optional coffee

If this example saved you some time and you'd like to buy me a coffee, a contribution is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
