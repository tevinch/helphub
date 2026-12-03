"""Render a single line of watermark text as a transparent PNG."""

import argparse
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--font", required=True, type=Path, help="Path to your TTF or OTF file")
    parser.add_argument("--text", required=True, help="A single line, such as a status and revision")
    parser.add_argument("output", type=Path, help="Output PNG path")
    args = parser.parse_args()
    if not args.text.strip() or not args.text.isprintable() or len(args.text) > 100:
        parser.error("text must contain 1 to 100 printable characters on one line")

    try:
        font = ImageFont.truetype(str(args.font), size=144)
    except OSError as error:
        parser.error(f"could not load font: {error}")

    left, top, right, bottom = font.getbbox(args.text)
    padding = 6
    image = Image.new("RGBA", (right - left + 2 * padding, bottom - top + 2 * padding))
    ImageDraw.Draw(image).text(
        (padding - left, padding - top), args.text, font=font, fill=(0, 0, 0, 255)
    )
    image.save(args.output, format="PNG")


if __name__ == "__main__":
    main()
