"""Keyword-only APIs. No type checker is required at runtime."""

from typing import overload


@overload
def foo(*, bar: None, baz: int | None) -> int | None: ...


@overload
def foo(*, bar: int | None, baz: int) -> int | None: ...


def foo(*, bar: int | None, baz: int | None) -> int | None:
    """Require baz whenever bar is set."""
    if bar is not None and baz is None:
        raise ValueError("bar requires baz")
    return bar if bar is not None else baz


@overload
def choose(*, left: int, right: int | None = None) -> int: ...


@overload
def choose(*, left: int | None = None, right: int) -> int: ...


def choose(*, left: int | None = None, right: int | None = None) -> int:
    """Require at least one non-None value, even if the other is omitted."""
    if left is not None:
        return left
    if right is not None:
        return right
    raise ValueError("supply at least one value")
