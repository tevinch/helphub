"""A small stand-in for a plotting API. Return the resolved pattern."""
Pattern = tuple[int, ...]


def scatter(
    x: list[float] | None,
    y: list[float] | None,
    connect_with_line: bool | None = None,
    line_colour: str | int | tuple[int, int, int] | None = None,
    line_style: str | int | Pattern | None = None,
    line_width: float | None = None,
    dashes: Pattern | None = None,
) -> Pattern | None:
    settings = (line_colour, line_style, line_width, dashes)
    if connect_with_line is False and any(v is not None for v in settings):
        raise ValueError("line settings require a line")
    if dashes is not None:
        if isinstance(line_style, tuple):
            raise ValueError("two dash patterns")
        if line_style == "solid":
            raise ValueError("solid with dashes")
    return line_style if isinstance(line_style, tuple) else dashes
