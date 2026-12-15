# Use a Protomaps vector basemap in Leaflet

Keep your Leaflet map, controls and markers. [MapLibre GL Leaflet](https://github.com/maplibre/maplibre-gl-leaflet) draws the vector basemap as one layer. The [PMTiles protocol](https://docs.protomaps.com/pmtiles/maplibre) reads the visible tiles from a single archive.

This example uses Leaflet 1.9.4, MapLibre GL JS 6.22.0, the MapLibre adapter 0.1.4 and PMTiles 4.5.0. It requires WebGL 2. Leaflet handles the gestures, so the map stays north-up without pitch or rotation.

## Run the waterfront example

Use Node.js 22 or newer, npm and the [PMTiles CLI](https://docs.protomaps.com/pmtiles/cli). In this directory, extract a small area around San Francisco. The example reads a regional copy from your machine. The archive stays out of the repository.

```sh
pmtiles extract https://build.protomaps.com/20261214.pmtiles bay.pmtiles --bbox=-122.55,37.68,-122.26,37.90 --maxzoom=12 --download-threads=3
pmtiles verify bay.pmtiles
npm install --ignore-scripts
npm start
```

If the dated build has expired, replace the first URL with a current v4 archive URL from [Protomaps builds](https://maps.protomaps.com/builds/). The tested extract was about 2.5 MB. Use the extract command to avoid downloading the entire planet file.

Open [the local map](http://127.0.0.1:8080/). Click the Ferry Building marker, close the popup, zoom in one level and drag the map a little. Click the marker again and zoom back out. The roads and shoreline should still line up with the marker.

## Adapt an existing map

- [index.html](index.html) uses an import map to share the same Leaflet and MapLibre instances with the adapter. It loads both stylesheets and resolves the module worker locally.
- In [map.js](map.js), register the protocol once before creating the layer. Reuse your existing `L.Map` and replace its old base layer. Keep your markers and overlays attached to Leaflet.
- Change the archive URL, bounds, view and attribution to match your data. For a hosted file, use its absolute URL after `pmtiles://`. The host needs byte-range responses and, across origins, CORS. In the Network panel, archive requests should return `206 Partial Content`.
- The source key `bay` matches the first argument to `layers("bay", LIGHT)`. This style expects the Protomaps basemap schema. Other vector tilesets need styles matching their own source layers. The example omits labels to avoid font and sprite requests. For labels, follow the [Protomaps style and asset guide](https://docs.protomaps.com/basemaps/maplibre).
- Leaflet zoom 13 corresponds to MapLibre zoom 12 in the adapter. Higher zooms enlarge those tiles. Raise `--maxzoom` when extracting if you need finer detail.

A Chromium check confirmed range responses, rendered road and water features, and a working Leaflet popup before and after dragging and zooming. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), via [Protomaps](https://protomaps.com/).

## Estimate the extra download

If you already serve Leaflet, the vector dependencies here add about **494 KiB** with gzip. The MapLibre main module accounts for 299 KiB, its worker 148 KiB and its CSS 10 KiB. The adapter, style, PMTiles and fflate account for the remaining 37 KiB.

This is an estimate for these exact imports. To repeat it, load the page with an empty browser cache, list the unique JS, MJS and CSS files requested under `node_modules`, exclude Leaflet itself, and gzip each file separately at level 9. Include the worker even though the page never imports it directly. The estimate excludes application code, images and map data. A bundled build may have different compression and tree shaking.

If the download is too large and you have pre-rendered raster tiles, [Leaflet’s tile layer](https://leafletjs.com/reference.html#tilelayer) can display them without the vector renderer. That requires a raster source and gives up local vector styling.

## Optional coffee

If this example saved you time, a coffee is entirely optional.

- **USDC / SOL · Solana:** `9tY6D9mwcFaJwwzEHvw2v7nhSpdjqjNBYtuooyBN6rYy`
- **USDC / ETH · Base:** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
- **USDT · BNB Smart Chain (BEP20):** `0x568Ab98578d682FB0B0b45619BE73EbFfbf5a6eA`
