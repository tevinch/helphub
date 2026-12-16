# pyright: strict
from collections.abc import Callable
from typing import TYPE_CHECKING, assert_type, reveal_type
from trace_calls import events, trace


@trace
def plain(key: int) -> int:
    return key


@trace()
def configured(key: int) -> int:
    return key


class Demo:
    base = 10

    @trace
    def method(self, key: int) -> int:
        return self.base + key

    @trace
    @classmethod
    def by_class(cls, key: int) -> int:
        return cls.base + key

    @trace
    @staticmethod
    def static(key: int) -> int:
        return key

    @trace(label="m")
    def method2(self, key: int) -> int:
        return self.base + key

    @trace(label="c")
    @classmethod
    def by_class2(cls, key: int) -> int:
        return cls.base + key

    @trace(label="s")
    @staticmethod
    def static2(key: int) -> int:
        return key


obj = Demo()
if TYPE_CHECKING:
    reveal_type(plain)
    reveal_type(configured)
    reveal_type(obj.method)
    reveal_type(obj.by_class)
    reveal_type(obj.static)
    reveal_type(obj.method2)
    reveal_type(obj.by_class2)
    reveal_type(obj.static2)


class Child(Demo):
    base = 100


@trace
def apply(callback: Callable[[], int]) -> int:
    return callback()


@trace(label="zero")
def zero() -> int:
    return 42


def check() -> None:
    events.clear()
    for key in (1, 2):
        assert assert_type(plain(key), int) == key
        assert assert_type(configured(key=key), int) == key
        assert assert_type(obj.method(key=key), int) == 10 + key
        assert assert_type(obj.by_class(key=key), int) == 10 + key
        assert assert_type(obj.static(key=key), int) == key
        assert assert_type(obj.method2(key=key), int) == 10 + key
        assert assert_type(obj.by_class2(key=key), int) == 10 + key
        assert assert_type(obj.static2(key=key), int) == key
        assert Demo.method(obj, key) == 10 + key
        assert Child.by_class(key) == 100 + key
        assert Child.by_class2(key) == 100 + key
        assert Child.static(key) == Child.static2(key) == key
        assert assert_type(apply(zero), int) == 42
    assert events == 2 * (
        ["call"] * 5 + ["m", "c", "s", "call", "call", "c", "call", "s", "call", "zero"]
    )
    print(f"{len(events)} wrapped calls passed")


if __name__ == "__main__":
    check()
