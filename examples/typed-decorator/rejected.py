"""Type-check separately. Each line in the guard should cause one error."""
from typing import TYPE_CHECKING

from check import apply, configured, obj, plain, zero

if TYPE_CHECKING:
    plain("x")
    configured("x")
    obj.method("x")
    obj.by_class("x")
    obj.static("x")
    obj.method2("x")
    obj.by_class2("x")
    obj.static2("x")
    apply(2)
    zero(1)
