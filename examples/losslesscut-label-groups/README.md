# Merge LosslessCut segments by label

Give disjoint segments the same label while cutting one source video. Export all the segments once, then use the small desktop window in this folder to join every label into a separate video. You can change the order within a label before joining. The original cuts and exported clips stay available.

## In LosslessCut

1. Label each segment with its group, for example `A, B, C, A, C, A, B, A`. Use distinct, filename-friendly labels. The helper reads the exported names, so two labels that LosslessCut shortens or sanitizes to the same text will appear as a single group.
2. Select all the segments you want. Export them as **separate files** into a fresh folder, using one container for the entire export (MKV, MP4 or MOV). Choose the audio and video tracks you want to keep. The usual LosslessCut keyframe rules still apply.
3. In the export filename template, enter `lc-${SEG_NUM}-${SEG_LABEL}${EXT}`. Check the preview for a name such as `lc-1-A.mkv`, then export. This is a per-segment template. [LosslessCut filename reference](https://github.com/mifi/lossless-cut/blob/v3.70.2/docs/file-name-template.md)

## Join all groups

Download [merge_groups.pyw](./merge_groups.pyw) using GitHub’s **Download raw file** button. Open it with Python 3 and Tk. The standard Windows and macOS installers from python.org include Tk. From a terminal, `python3 merge_groups.pyw` opens the same window.

1. Click **Choose exported clips…** and select the folder from step 2. Only files with the `lc-` prefix are considered. Check that all your labels and clips appear in the preview.
2. The initial order follows the segment numbers. To change it, select a clip and click **Move clip up** or **Move clip down**.
3. Click **Merge all groups** once. If asked for FFmpeg, pick the executable from your installed LosslessCut. On macOS it is in `LosslessCut.app/Contents/Resources/ffmpeg` (use **⌘⇧G** to enter the path in the file picker). An installed `ffmpeg` on PATH also works.
4. The finish dialog shows the output folder. For the eight labels above, you get three videos containing segments **1,4,6,8**, **2,7**, and **3,5**. Every successful run gets a fresh folder.

This uses FFmpeg stream copy on tracks from a single export. It does not recut frames or rebuild chapters. Keep one source, stream layout and export format per input folder. Use enough free space for both the individual clips and the joined output.

## Verification

LosslessCut 3.70.2 on macOS exported eight labeled segments from one H.264/PCM Matroska source. In a scripted desktop check, moving clip 8 up one place and pressing **Merge all groups** produced **1,4,8,6**, **2,7**, and **3,5**. Each output’s decoded video frame hashes and audio samples matched its source clips in that order. A second run produced a separate set. All eight input files retained their original hashes.

## Optional coffee

This example is free. If it saved you time, a coffee is welcome and entirely optional.

- **USDC / SOL · Solana** — `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20)** — `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
