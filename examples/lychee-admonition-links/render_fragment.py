#!/usr/bin/env python3
"""Render one Markdown source file for lychee's --preprocess option."""
from pathlib import Path
import sys

import markdown


def render(path):
    return markdown.markdown(
        path.read_text(encoding="utf-8"),
        extensions=["admonition", "pymdownx.tabbed", "pymdownx.superfences", "toc"],
        extension_configs={"pymdownx.tabbed": {"alternate_style": True}},
    )


if __name__ == "__main__":
    print(render(Path(sys.argv[1])))
