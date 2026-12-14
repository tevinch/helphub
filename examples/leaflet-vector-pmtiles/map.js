import * as L from "leaflet";
import { addProtocol } from "maplibre-gl";
import { maplibreGL } from "@maplibre/maplibre-gl-leaflet";
import { Protocol } from "pmtiles";
import { LIGHT, layers } from "@protomaps/basemaps";

// Register once, before creating any MapLibre layers.
const protocol = new Protocol();
addProtocol("pmtiles", protocol.tile);

const pier = [37.7955, -122.3937];
export const map = L.map("map", {
  minZoom: 13,
  maxZoom: 16,
  maxBounds: [[37.68, -122.55], [37.90, -122.26]],
  maxBoundsViscosity: 1,
}).setView(pier, 13);

// The marker and its popup belong to Leaflet, independent of the tile source.
export const marker = L.marker(pier, { alt: "Ferry Building" })
  .bindPopup("Ferry Building · San Francisco")
  .addTo(map);

const archive = new URL("./bay.pmtiles", import.meta.url);
export const base = maplibreGL({
  attributionControl: {
    customAttribution: '<a href="https://protomaps.com/">Protomaps</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
  },
  style: {
    version: 8,
    sources: {
      bay: { type: "vector", url: `pmtiles://${archive.href}` },
    },
    // Without a language, the style needs no external fonts or sprites.
    layers: layers("bay", LIGHT),
  },
}).addTo(map);

new ResizeObserver(() => map.invalidateSize()).observe(map.getContainer());
const status = document.querySelector("#status");
const gl = base.getMaplibreMap();
let loadFailed = false;
gl.on("error", ({ error }) => {
  loadFailed = true;
  status.textContent = "Could not load the map. Check bay.pmtiles and HTTP range support.";
  console.error(error);
});
gl.once("load", () => {
  if (loadFailed) return;
  if (gl.queryRenderedFeatures().length) {
    status.textContent = "Zoom or drag the map, then select the marker to open its Leaflet popup.";
  } else {
    status.textContent = "No features at this location. Check the archive bounds and layer names.";
  }
});
