from typing import Literal, assert_type
from chart import Pattern, scatter

assert_type(scatter([], [], False), Pattern | None)
scatter(None, None, False, None, None, None, None)
scatter([], [], True, "red", "solid", 0)
scatter([], [], line_style=(2, 1))
scatter([], [], dashes=(1,), line_style="dotted")
scatter([], [], False, line_width=0)  # line settings require a line
scatter([], [], False, 0)  # line settings require a line
scatter([], [], False, line_style="")  # line settings require a line
scatter([], [], False, dashes=())  # line settings require a line
scatter([], [], True, None, (1,), 2, (3,))  # two dash patterns
scatter([], [], dashes=(2,), line_style="solid")  # solid with dashes


def options(s: Literal["solid"], pattern: Pattern, dynamic: str) -> None:
    scatter([], [], line_style=s, dashes=pattern)  # solid with dashes
    scatter([], [], line_style=pattern, dashes=(1,))  # two dash patterns
    scatter([], [], line_style=dynamic, dashes=pattern)
