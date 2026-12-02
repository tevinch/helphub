"""Attach caller-supplied WebVTT data to media positions in a Docling HTML conversion."""

from __future__ import annotations

import argparse
import warnings
from collections.abc import Mapping
from hashlib import sha256
from io import BytesIO
from pathlib import Path
from urllib.parse import urlsplit
from uuid import uuid4

from bs4 import BeautifulSoup, Tag
from docling.datamodel.backend_options import HTMLBackendOptions
from docling.datamodel.base_models import DocumentStream, InputFormat
from docling.document_converter import DocumentConverter, HTMLFormatOption
from docling.exceptions import ConversionError
from docling_core.types.doc import (
    DoclingDocument,
    DocumentOrigin,
    FloatingMeta,
    MediaRef,
    TextItem,
    TrackItem,
)
from docling_core.types.doc.common.reference import media_type_of

MAX_TRACK_BYTES = 1024 * 1024
TRACK_KINDS = {"captions", "subtitles", "descriptions"}
TRACK_META_NAME = "html__text_track"


def _media_reference(tag: Tag) -> MediaRef | None:
    source = tag.find("source", src=True, recursive=False)
    uri = tag.get("src") or (source.get("src") if source else None)
    if not isinstance(uri, str) or not uri.strip():
        return None
    uri = uri.strip()
    try:
        mimetype = media_type_of(urlsplit(uri).path)
        if tag.name == "audio" and mimetype == "video/mp4":
            mimetype = "audio/mp4"
        if mimetype and mimetype.startswith(f"{tag.name}/"):
            return MediaRef(mimetype=mimetype, uri=uri)
    except ValueError:
        pass
    warnings.warn(f"Cannot record the {tag.name} source {uri!r}", RuntimeWarning, stacklevel=2)
    return None


def _selected_tracks(media: Tag) -> dict[str, Tag]:
    selected: dict[str, Tag] = {}
    for track in media.find_all("track", recursive=False):
        kind = str(track.get("kind", "subtitles")).strip().lower()
        if kind not in TRACK_KINDS:
            continue
        current = selected.get(kind)
        if current is None or (track.has_attr("default") and not current.has_attr("default")):
            selected[kind] = track
    return selected


def _attach_tracks(
    converter: DocumentConverter,
    document: DoclingDocument,
    parent: TrackItem,
    media: Tag,
    supplied: Mapping[str, bytes],
) -> None:
    for kind, track in _selected_tracks(media).items():
        src = str(track.get("src", "")).strip()
        data = supplied.get(src)
        if data is None:
            warnings.warn(f"No supplied WebVTT for {src!r}", RuntimeWarning, stacklevel=2)
            continue
        if len(data) > MAX_TRACK_BYTES:
            warnings.warn(f"WebVTT exceeds the size limit for {src!r}", RuntimeWarning, stacklevel=2)
            continue
        try:
            stream = DocumentStream(name="text-track.vtt", stream=BytesIO(data))
            text_document = converter.convert(stream).document
        except ConversionError:
            warnings.warn(f"Invalid WebVTT for {src!r}", RuntimeWarning, stacklevel=2)
            continue
        for text_track in text_document.tracks:
            if text_track.meta is None:
                text_track.meta = FloatingMeta()
            text_track.meta.set_custom_field("html", "text_track", {
                "kind": kind,
                "srclang": track.get("srclang"),
                "label": track.get("label"),
                "src": src,
            })
        document.add_node_items(node_items=text_document.tracks, doc=text_document, parent=parent)


def convert_with_tracks(
    html: str,
    supplied: Mapping[str, bytes],
    *,
    name: str = "document.html",
) -> DoclingDocument:
    """Convert HTML, including the text tracks explicitly supplied by the caller."""
    soup = BeautifulSoup(html, "html.parser")
    markers: dict[str, Tag] = {}
    media_elements = [
        tag for tag in soup.find_all(["video", "audio"])
        if tag.find_parent(["video", "audio"]) is None
    ]
    for media in media_elements:
        marker = f"HTMLMEDIA{uuid4().hex}"
        anchor = soup.new_tag("p")
        anchor.string = marker
        media.insert_before(anchor)
        for child in tuple(media.contents):
            if isinstance(child, Tag) and child.name in {"source", "track"}:
                continue
            media.insert_before(child.extract())
        media.extract()
        markers[marker] = media

    converter = DocumentConverter(
        allowed_formats=[InputFormat.HTML, InputFormat.VTT],
        format_options={
            InputFormat.HTML: HTMLFormatOption(
                backend_options=HTMLBackendOptions(
                    enable_local_fetch=False,
                    enable_remote_fetch=False,
                    fetch_images=False,
                    render_page=False,
                ),
            ),
        },
    )
    document = converter.convert_string(str(soup), format=InputFormat.HTML, name=name).document
    anchors = [
        item for item, _ in document.iterate_items()
        if isinstance(item, TextItem) and item.text in markers
    ]
    if len(anchors) != len(markers) or {anchor.text for anchor in anchors} != markers.keys():
        raise ValueError("Use standalone media elements with a separate Docling text position.")

    for anchor in anchors:
        media = markers[anchor.text]
        reference = _media_reference(media)
        parent = document.insert_track(
            sibling=anchor,
            after=False,
            audio=reference if media.name == "audio" else None,
            video=reference if media.name == "video" else None,
        )
        _attach_tracks(converter, document, parent, media, supplied)
    document.delete_items(node_items=anchors)
    if document.origin is not None:
        origin = document.origin.model_dump()
        origin["binary_hash"] = sha256(html.encode("utf-8")).hexdigest()
        document.origin = DocumentOrigin.model_validate(origin)
    return document


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("html_path", type=Path, help="UTF-8 HTML file")
    parser.add_argument(
        "--track", action="append", nargs=2, metavar=("SRC", "VTT_PATH"), default=[],
        help="Map an HTML track's src to an explicit local WebVTT file",
    )
    parser.add_argument("--format", choices=("markdown", "json"), default="markdown")
    args = parser.parse_args()
    supplied = {}
    for src, path in args.track:
        with Path(path).open("rb") as stream:
            supplied[src] = stream.read(MAX_TRACK_BYTES + 1)

    document = convert_with_tracks(
        args.html_path.read_bytes().decode("utf-8"),
        supplied,
        name=args.html_path.name,
    )
    if args.format == "json":
        print(document.model_dump_json(indent=2))
    else:
        print(document.export_to_markdown(blocked_meta_names={TRACK_META_NAME}))


if __name__ == "__main__":
    main()
