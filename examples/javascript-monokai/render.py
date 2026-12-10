"""Render JavaScript from standard input as a self-contained HTML document."""
import sys

from pygments import highlight
from pygments.formatters import HtmlFormatter
from pygments.lexers import JavascriptLexer
from pygments.styles.monokai import MonokaiStyle
from pygments.token import Name


class JavascriptMonokai(MonokaiStyle):
    styles = {**MonokaiStyle.styles, Name.Other: "#f8f8f2"}


def render(source):
    formatter = HtmlFormatter(style=JavascriptMonokai, full=True, title="JavaScript")
    return highlight(source, JavascriptLexer(), formatter)


if __name__ == "__main__":
    sys.stdout.write(render(sys.stdin.read()))
