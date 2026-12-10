# Exchange a darktable headline and caption through XMP

A photo caption, a headline and a title are three different fields. For a workflow that exchanges darktable sidecars with a picture desk, use the following fields on both sides.

| Value | Tag in darktable's metadata editor | ExifTool name |
| --- | --- | --- |
| Headline | `Xmp.photoshop.Headline` | `XMP-photoshop:Headline` |
| Caption | `Xmp.dc.description` | `XMP-dc:Description` |
| Separate title | `Xmp.dc.title` | `XMP-dc:Title` |

## Set up one test photo

1. Start with a copy of a photo and its complete darktable sidecar. In lighttable, open **metadata editor**. In its presets menu open **preferences**. Use **+** to find the XMP tags above and add the missing ones. Make the fields visible. The description field is the caption.
2. For an existing image, keep the old IPTC fields visible while you copy their values into the corresponding XMP fields. Adding another field does not migrate its contents. Apply the changes and let darktable write the sidecar. With sidecars enabled, a typical name is `still.jpg.xmp`.
3. Inspect the sidecar using [ExifTool](https://exiftool.org/). Reading named fields works whether the writer serialized a simple property as an XML attribute or an element. Description can hold multiple languages. The unsuffixed read below gives its default value.

```sh
exiftool -G1 -s -XMP-photoshop:Headline -XMP-dc:Description -XMP-dc:Title still.jpg.xmp
```

## Bring an external caption edit back

Close darktable after it has saved the photo. With ExifTool, change the two fields **in a copy of the whole sidecar**. This example edits the default-language caption explicitly so other translations can remain.

```sh
cp still.jpg.xmp desk-edit.xmp
exiftool '-XMP-photoshop:Headline=Evening ferry service resumes' \
  '-XMP-dc:Description-x-default=The evening ferry returns to service on Thursday.' desk-edit.xmp
exiftool -G1 -s -XMP-photoshop:Headline -XMP-dc:Description -XMP-dc:Title desk-edit.xmp
```

For a disposable photo copy, back up the original sidecar, put the edited whole sidecar at the exact original filename, then start darktable with **storage → look for updated XMP files on startup** enabled. The file's modification time must be newer than the catalog's recorded time. In the conflict dialog, select the intended row and choose **keep the XMP edit** for the incoming version. This choice also takes that sidecar's edit history. A caption-only XMP document from another tool is unsuitable as a replacement for the complete darktable sidecar.

With darktable 5.6.2 a synthetic photo's native metadata fields first wrote the original headline and caption. ExifTool 13.59 read and updated the complete sidecar. Applying it through darktable's native sidecar loader returned both new values in the catalog, with the separate title, creator, rights and four history entries preserved. The sample contained no drawn masks. Check the result on representative copies before using this workflow on a larger library. The startup dialog steps follow the 5.6.2 implementation. The readback check used the native loader directly.

[Metadata editor](https://docs.darktable.org/usermanual/development/en/module-reference/utility-modules/shared/metadata-editor/) · [darktable sidecars](https://docs.darktable.org/usermanual/development/en/overview/sidecar-files/sidecar/) · [5.6.2 conflict dialog](https://github.com/darktable-org/darktable/blob/release-5.6.2/src/control/crawler.c)

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
