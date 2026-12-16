# pyright: strict
from __future__ import annotations

from collections.abc import Callable
from functools import wraps
from typing import overload

events: list[str] = []


class Trace:
    def __init__(self, label: str = "call") -> None:
        self.label = label

    @overload
    def __call__[T, **P, R](self, fn: classmethod[T, P, R], /) -> classmethod[T, P, R]: ...

    @overload
    def __call__[**P, R](self, fn: staticmethod[P, R], /) -> staticmethod[P, R]: ...

    @overload
    def __call__[**P, R](self, fn: Callable[P, R], /) -> Callable[P, R]: ...

    @overload
    def __call__(self, /, *, label: str = "call") -> Trace: ...

    def __call__[T, **P, R](
        self,
        fn: classmethod[T, P, R] | staticmethod[P, R] | Callable[P, R] | None = None,
        /,
        *,
        label: str = "call",
    ) -> classmethod[T, P, R] | staticmethod[P, R] | Callable[P, R] | Trace:
        if fn is None:
            return Trace(label)
        # A staticmethod is callable too. Keep the descriptor so it never binds self.
        if isinstance(fn, staticmethod):
            return staticmethod(self.wrap(fn.__func__))
        if callable(fn):
            return self.wrap(fn)
        # The remaining case is the non-callable classmethod descriptor.
        return classmethod(self.wrap(fn.__func__))

    def wrap[**P, R](self, fn: Callable[P, R]) -> Callable[P, R]:
        @wraps(fn)
        def wrapper(*args: P.args, **kwargs: P.kwargs) -> R:
            events.append(self.label)
            return fn(*args, **kwargs)
        return wrapper


trace = Trace()
